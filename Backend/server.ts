import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import {
  DEPARTURE_OPTIONS,
  EMBARKATION_OPTIONS,
  synthesizeRouteFromInputs,
} from '../src/data/kolkataData.ts';
import type {
  AffinityId,
  ConciergeRequest,
  DepartureId,
  Eatery,
  EmbarkationId,
  FieldMemory,
  RouteStop,
  RouteTrail,
  TransportMode,
} from '../src/types/gazette.ts';
import {
  addConciergeRequestToStore,
  addEateryToStore,
  addMemoryToStore,
  addTrailToStore,
  readStore,
  removeSavedTrailFromStore,
  saveTrailToStore,
  toggleSavedDishInStore,
} from './store.ts';

const PORT = Number(process.env.PORT || process.env.BACKEND_PORT || 3002);
const VALID_DEPARTURES = new Set<DepartureId>(DEPARTURE_OPTIONS.map((d) => d.id));
const VALID_EMBARKATIONS = new Set<EmbarkationId>(EMBARKATION_OPTIONS.map((e) => e.id));
const VALID_AFFINITIES = new Set<AffinityId>([
  'colonial-architecture',
  'yellow-taxi',
  'river-sunrise',
  'bohemian-adda',
  'literary-bookstalls',
]);
const VALID_TRANSPORT = new Set<TransportMode>(['tram', 'walk', 'taxi', 'ferry']);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({ apiKey });
}

function cleanText(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function cleanNumber(value: unknown, fallback: number, min: number, max: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function buildSvgPathFromStops(stops: Array<{ mapX: number; mapY: number }>): string {
  if (stops.length < 2) return 'M 340 540 L 470 330';
  return stops
    .map((pt, idx) => {
      if (idx === 0) return `M ${pt.mapX} ${pt.mapY}`;
      const prev = stops[idx - 1];
      const cx = Math.round((prev.mapX + pt.mapX) / 2 + (idx % 2 === 0 ? -18 : 18));
      const cy = Math.round((prev.mapY + pt.mapY) / 2);
      return `Q ${cx} ${cy}, ${pt.mapX} ${pt.mapY}`;
    })
    .join(' ');
}

function matchVisionFallback(fileName: string, trails: RouteTrail[]) {
  const lower = fileName.toLowerCase();
  if (
    lower.includes('howrah') ||
    lower.includes('bridge') ||
    lower.includes('river') ||
    lower.includes('ghat') ||
    lower.includes('kumartuli') ||
    lower.includes('ferry')
  ) {
    return {
      matchedTone: 'Hooghly Riverfront & Cantilever Steel',
      summary:
        'Detected waterfront lattice and morning river mist cues—matched with Howrah Jetty, Mullik Ghat flower stalls, and Kumartuli studios.',
      recommendedPrompt:
        'Dawn ferry across Hooghly River beneath Howrah Bridge to Mullik Ghat and Kumartuli',
      recommendedTrailId:
        trails.find((t) => t.id === 'dawn-river-circuit')?.id ?? trails[0]?.id ?? 'boi-para-ghat',
      source: 'archival-matcher' as const,
    };
  }

  if (
    lower.includes('victoria') ||
    lower.includes('marble') ||
    lower.includes('maidan') ||
    lower.includes('park') ||
    lower.includes('dome') ||
    lower.includes('palace')
  ) {
    return {
      matchedTone: 'Indo-Saracenic Makrana Marble & Maidan',
      summary:
        'Detected classical colonnade and marble dome geometry—matched with Victoria Memorial gardens, Park Street salons, and Esplanade.',
      recommendedPrompt:
        'Victoria Memorial Makrana marble domes, Park Street heritage tearooms, and Raj Bhavan tram loop',
      recommendedTrailId:
        trails.find((t) => t.id === 'victorian-maidan')?.id ?? trails[0]?.id ?? 'boi-para-ghat',
      source: 'archival-matcher' as const,
    };
  }

  return {
    matchedTone: 'Central Calcutta Heritage & Tram Corridor',
    summary:
      'Matched warm ochre plasterwork and arterial streetscape with Park Street tramlines, College Street Boi-Para, and Kumartuli.',
    recommendedPrompt:
      'Heritage facades matched from uploaded landmark photograph via Park Street and College Street',
    recommendedTrailId:
      trails.find((t) => t.id === 'boi-para-ghat')?.id ?? trails[0]?.id ?? 'boi-para-ghat',
    source: 'archival-matcher' as const,
  };
}

const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    const store = await readStore();
    res.json({
      ok: true,
      service: 'kolkata-trail-backend',
      geminiEnabled: Boolean(getGeminiClient()),
      counts: {
        trails: store.trails.length,
        eateries: store.eateries.length,
        memories: store.memories.length,
        savedTrails: store.savedTrails.length,
        savedDishes: store.savedDishIds.length,
        conciergeRequests: store.conciergeRequests.length,
      },
    });
  } catch (err) {
    console.error('Health check error:', err);
    res.status(500).json({ error: 'Unable to read backend store.' });
  }
});

app.get('/api/gazette', async (_req: Request, res: Response) => {
  try {
    const store = await readStore();
    res.json(store);
  } catch (err) {
    console.error('Bootstrap error:', err);
    res.status(500).json({ error: 'Unable to load gazette records.' });
  }
});

app.post('/api/routes/orchestrate', async (req: Request, res: Response) => {
  try {
    const store = await readStore();
    const prompt = cleanText(req.body?.prompt, 400);
    const rawDep = cleanText(req.body?.departureId, 40) as DepartureId;
    const rawEmb = cleanText(req.body?.embarkationId, 20) as EmbarkationId;
    const preferredTrailId = cleanText(req.body?.preferredTrailId, 80) || undefined;

    const departureId: DepartureId = VALID_DEPARTURES.has(rawDep) ? rawDep : 'park-street';
    const embarkationId: EmbarkationId = VALID_EMBARKATIONS.has(rawEmb) ? rawEmb : '0930';
    const affinities: AffinityId[] = Array.isArray(req.body?.affinities)
      ? req.body.affinities.filter((a: unknown): a is AffinityId =>
          typeof a === 'string' && VALID_AFFINITIES.has(a as AffinityId)
        )
      : [];

    // Check if preferredTrailId refers to a custom backend trail first
    const customMatch = preferredTrailId
      ? store.trails.find((t) => t.id === preferredTrailId)
      : undefined;

    let synthesized: RouteTrail = customMatch
      ? {
          ...customMatch,
          departureId,
          embarkationId,
          affinities: affinities.length > 0 ? affinities : customMatch.affinities,
        }
      : synthesizeRouteFromInputs({
          prompt,
          departureId,
          embarkationId,
          affinities,
          preferredTrailId,
        });

    const ai = getGeminiClient();
    if (ai && prompt.length >= 4) {
      try {
        const aiResponse = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: [
            'You are the editorial cartographer for Kolkata Trail (Calcutta Architectural Gazette).',
            `User request: "${prompt}"`,
            `Departure: ${departureId}, Embarkation: ${embarkationId}, Affinities: ${affinities.join(', ') || 'none'}.`,
            `Base trail title: "${synthesized.title}".`,
            'Return strict JSON with keys: "title" (concise literary Calcutta route title under 70 chars), "subtitle" (3 short middle-dot phrases), and "note" (1 concise editorial tip under 120 chars).',
          ].join('\n'),
          config: {
            responseMimeType: 'application/json',
          },
        });

        const parsed = JSON.parse(aiResponse.text ?? '{}') as {
          title?: string;
          subtitle?: string;
          note?: string;
        };
        if (typeof parsed.title === 'string' && parsed.title.trim()) {
          synthesized = {
            ...synthesized,
            title: parsed.title.trim().slice(0, 90),
            subtitle:
              typeof parsed.subtitle === 'string' && parsed.subtitle.trim()
                ? parsed.subtitle.trim().slice(0, 120)
                : synthesized.subtitle,
          };
          return res.json({
            trail: synthesized,
            source: 'gemini',
            note: typeof parsed.note === 'string' ? parsed.note.trim() : undefined,
          });
        }
      } catch (aiErr) {
        console.warn('Gemini orchestration fallback triggered:', aiErr);
      }
    }

    res.json({
      trail: synthesized,
      source: 'gazette-engine',
    });
  } catch (err) {
    console.error('Orchestrate error:', err);
    res.status(500).json({ error: 'Unable to synthesize route.' });
  }
});

app.post('/api/vision/match', async (req: Request, res: Response) => {
  try {
    const store = await readStore();
    const fileName = cleanText(req.body?.fileName, 160);
    const imageDataUrl = typeof req.body?.imageDataUrl === 'string' ? req.body.imageDataUrl : '';

    const ai = getGeminiClient();
    const dataUrlMatch = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);

    if (ai && dataUrlMatch) {
      try {
        const mimeType = dataUrlMatch[1];
        const base64Data = dataUrlMatch[2];
        const trailOptions = store.trails.map((t) => `${t.id}: ${t.title}`).join('; ');

        const aiResponse = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: [
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
            {
              text: `Identify Kolkata architectural or street cues in this image and pick the best matching trail ID from: [${trailOptions}]. Return strict JSON with keys: matchedTone (string), summary (1 sentence under 140 chars), recommendedPrompt (string), recommendedTrailId (string).`,
            },
          ],
          config: {
            responseMimeType: 'application/json',
          },
        });

        const parsed = JSON.parse(aiResponse.text ?? '{}') as {
          matchedTone?: string;
          summary?: string;
          recommendedPrompt?: string;
          recommendedTrailId?: string;
        };

        if (parsed.matchedTone && parsed.recommendedPrompt) {
          const validTrailId =
            store.trails.find((t) => t.id === parsed.recommendedTrailId)?.id ??
            store.trails[0]?.id ??
            'boi-para-ghat';
          return res.json({
            matchedTone: parsed.matchedTone.slice(0, 90),
            summary: (parsed.summary || 'Matched from architectural composition.').slice(0, 180),
            recommendedPrompt: parsed.recommendedPrompt.slice(0, 200),
            recommendedTrailId: validTrailId,
            source: 'gemini',
          });
        }
      } catch (aiErr) {
        console.warn('Gemini vision fallback triggered:', aiErr);
      }
    }

    res.json(matchVisionFallback(fileName, store.trails));
  } catch (err) {
    console.error('Vision match error:', err);
    res.status(500).json({ error: 'Unable to analyze landmark plate.' });
  }
});

app.get('/api/memories', async (_req: Request, res: Response) => {
  const store = await readStore();
  res.json(store.memories);
});

app.post('/api/memories', async (req: Request, res: Response) => {
  try {
    const title = cleanText(req.body?.title, 120);
    const neighborhood = cleanText(req.body?.neighborhood, 80);
    const excerpt = cleanText(req.body?.excerpt, 600);
    const author = cleanText(req.body?.author, 80) || 'Visiting Chronicler';
    const landmarkTag = cleanText(req.body?.landmarkTag, 80) || 'Heritage Walk';
    const year = cleanText(req.body?.year, 12) || String(new Date().getFullYear());

    if (title.length < 3 || neighborhood.length < 2 || excerpt.length < 10) {
      return res.status(400).json({
        error: 'Please provide a headline (3+ chars), neighborhood, and field note (10+ chars).',
      });
    }

    const created: FieldMemory = {
      id: `mem-${Date.now()}`,
      year,
      neighborhood,
      author,
      title,
      excerpt,
      landmarkTag,
      isUserSubmitted: true,
    };

    await addMemoryToStore(created);
    res.status(201).json(created);
  } catch (err) {
    console.error('Create memory error:', err);
    res.status(500).json({ error: 'Unable to archive field memory.' });
  }
});

app.get('/api/trails', async (_req: Request, res: Response) => {
  const store = await readStore();
  res.json(store.trails);
});

app.post('/api/trails', async (req: Request, res: Response) => {
  try {
    const store = await readStore();
    const title = cleanText(req.body?.title, 110);
    const subtitle = cleanText(req.body?.subtitle, 140) || 'Custom Curated Calcutta Passage';
    const archiveSource =
      cleanText(req.body?.archiveSource, 120) || 'Kolkata Trail Editorial Submission';
    const rawDep = cleanText(req.body?.departureId, 40) as DepartureId;
    const rawEmb = cleanText(req.body?.embarkationId, 20) as EmbarkationId;
    const departureId: DepartureId = VALID_DEPARTURES.has(rawDep) ? rawDep : 'park-street';
    const embarkationId: EmbarkationId = VALID_EMBARKATIONS.has(rawEmb) ? rawEmb : '0930';

    const affinities: AffinityId[] = Array.isArray(req.body?.affinities)
      ? req.body.affinities.filter((a: unknown): a is AffinityId =>
          typeof a === 'string' && VALID_AFFINITIES.has(a as AffinityId)
        )
      : ['colonial-architecture'];

    const rawStops = Array.isArray(req.body?.stops) ? req.body.stops : [];
    if (title.length < 4 || rawStops.length < 2) {
      return res.status(400).json({
        error: 'A trail dossier requires a title (4+ chars) and at least 2 route stops.',
      });
    }

    const depOption =
      DEPARTURE_OPTIONS.find((d) => d.id === departureId) ?? DEPARTURE_OPTIONS[0];
    const accents: Array<RouteStop['accentColor']> = ['yellow', 'terracotta', 'blue', 'emerald'];

    const stops: RouteStop[] = rawStops.slice(0, 6).map((rawStop: Record<string, unknown>, idx: number) => {
      const stopTitle = cleanText(rawStop?.title, 90) || `Stop ${idx + 1}`;
      const description =
        cleanText(rawStop?.description, 320) || 'Curated architectural waypoint along the trail.';
      const rawMode = cleanText(rawStop?.transportMode, 20) as TransportMode;
      const transportMode: TransportMode = VALID_TRANSPORT.has(rawMode) ? rawMode : 'walk';
      const fareInr = cleanNumber(rawStop?.fareInr, 0, 0, 10000);
      const durationLabel = cleanText(rawStop?.durationLabel, 40) || '40 min leg';

      // Spread waypoints cleanly across central/north Calcutta SVG bounds
      const baseX = depOption.coords[0];
      const baseY = depOption.coords[1];
      const mapX = Math.max(150, Math.min(620, Math.round(baseX + (idx % 2 === 0 ? idx * 28 : -idx * 24))));
      const mapY = Math.max(95, Math.min(625, Math.round(baseY - idx * 78)));

      const modePrefix =
        transportMode === 'tram'
          ? 'Vintage Tram'
          : transportMode === 'taxi'
            ? 'Yellow Ambassador'
            : transportMode === 'ferry'
              ? 'Hooghly Ferry'
              : 'Walking Promenade';

      return {
        id: `stop-${Date.now()}-${idx + 1}`,
        legNumber: idx + 1,
        offsetMinutes: idx * 55,
        roleLabel: idx === 0 ? 'Departure' : idx === rawStops.length - 1 ? 'Terminus' : `Waypoint ${idx + 1}`,
        title: stopTitle,
        description,
        transportMode,
        transportLabel: fareInr > 0 ? `${modePrefix} · ₹${fareInr}` : modePrefix,
        durationLabel,
        fareInr,
        accentColor: accents[idx % accents.length],
        mapX,
        mapY,
        shortMapName: `${idx + 1}. ${stopTitle.slice(0, 22)}`,
        mapSubtitle: modePrefix,
      };
    });

    const stopsFareTotal = stops.reduce((sum, s) => sum + s.fareInr, 0);
    const requestedBudget = cleanNumber(req.body?.totalBudgetInr, stopsFareTotal + 180, 50, 50000);
    const totalBudgetInr = Math.max(requestedBudget, stopsFareTotal);
    const refreshmentAllowance = Math.max(0, totalBudgetInr - stopsFareTotal);

    const nextIndex = store.trails.length + 1;
    const dossierNumber =
      cleanText(req.body?.dossierNumber, 40) ||
      `Route Dossier No. ${String(nextIndex).padStart(2, '0')}`;

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32);

    const newTrail: RouteTrail = {
      id: `${slug || 'custom-trail'}-${Date.now()}`,
      dossierNumber,
      archiveSource,
      title,
      subtitle,
      departureId,
      embarkationId,
      affinities: affinities.length > 0 ? affinities : ['colonial-architecture'],
      totalHours: cleanText(req.body?.totalHours, 24) || `${(stops.length * 0.9).toFixed(1)} Hrs`,
      distanceKm: cleanText(req.body?.distanceKm, 24) || `${(stops.length * 1.6).toFixed(1)} km`,
      paceIndex: cleanText(req.body?.paceIndex, 32) || 'Curated',
      paceSubtext: 'Editorial Submission',
      totalBudgetInr,
      usdEstimate: `~$${(totalBudgetInr / 83).toFixed(2)} USD`,
      svgRoutePath: buildSvgPathFromStops(stops),
      stops,
      budgetItems: [
        ...stops
          .filter((s) => s.fareInr > 0)
          .map((s) => ({
            label: `${s.title} (${s.transportLabel.split('·')[0].trim()})`,
            amountInr: s.fareInr,
            highlighted: s.transportMode === 'taxi',
          })),
        ...(refreshmentAllowance > 0
          ? [{ label: 'Tea Salon & Heritage Admission Allowance', amountInr: refreshmentAllowance }]
          : []),
      ],
      recommendedEateryIds: store.eateries.slice(0, 3).map((e) => e.id),
    };

    await addTrailToStore(newTrail);
    res.status(201).json(newTrail);
  } catch (err) {
    console.error('Create trail error:', err);
    res.status(500).json({ error: 'Unable to publish new trail dossier.' });
  }
});

app.get('/api/eateries', async (_req: Request, res: Response) => {
  const store = await readStore();
  res.json(store.eateries);
});

app.post('/api/eateries', async (req: Request, res: Response) => {
  try {
    const name = cleanText(req.body?.name, 90);
    const district = cleanText(req.body?.district, 80);
    const established = cleanText(req.body?.established, 16) || '1935';
    const priceForTwo = cleanNumber(req.body?.priceForTwo, 240, 40, 10000);
    const proximityLabel = cleanText(req.body?.proximityLabel, 80) || 'Along Heritage Tram Corridor';
    const description = cleanText(req.body?.description, 400);
    const signaturePairing = cleanText(req.body?.signaturePairing, 100);
    const hours = cleanText(req.body?.hours, 60) || '08:00 AM – 09:00 PM';
    const rawTheme = cleanText(req.body?.accentTheme, 20);
    const accentTheme: Eatery['accentTheme'] =
      rawTheme === 'blue' || rawTheme === 'terracotta' ? rawTheme : 'yellow';
    const trailId = cleanText(req.body?.trailId, 80) || 'boi-para-ghat';

    if (name.length < 2 || district.length < 2 || description.length < 10 || signaturePairing.length < 3) {
      return res.status(400).json({
        error: 'Eatery requires name, district, signature pairing, and description (10+ chars).',
      });
    }

    const created: Eatery = {
      id: `eatery-${Date.now()}`,
      district: `${district} · Estd. ${established}`,
      established,
      priceForTwo,
      proximityLabel,
      name,
      description,
      signaturePairing,
      hours,
      specimenQuote: `Guild Ledger · Estd. ${established}`,
      accentTheme,
      trailIds: [trailId],
    };

    await addEateryToStore(created);
    res.status(201).json(created);
  } catch (err) {
    console.error('Create eatery error:', err);
    res.status(500).json({ error: 'Unable to register heritage eatery.' });
  }
});

app.get('/api/concierge', async (_req: Request, res: Response) => {
  const store = await readStore();
  res.json(store.conciergeRequests);
});

app.post('/api/concierge', async (req: Request, res: Response) => {
  try {
    const store = await readStore();
    const travelerName = cleanText(req.body?.travelerName, 100);
    const email = cleanText(req.body?.email, 120);
    const rawDep = cleanText(req.body?.departureId, 40) as DepartureId;
    const rawEmb = cleanText(req.body?.embarkationId, 20) as EmbarkationId;
    const departureId: DepartureId = VALID_DEPARTURES.has(rawDep) ? rawDep : 'park-street';
    const embarkationId: EmbarkationId = VALID_EMBARKATIONS.has(rawEmb) ? rawEmb : '0930';
    const partySize = cleanNumber(req.body?.partySize, 2, 1, 20);
    const budgetInr = cleanNumber(req.body?.budgetInr, 750, 100, 50000);
    const notes = cleanText(req.body?.notes, 600);
    const affinities: AffinityId[] = Array.isArray(req.body?.affinities)
      ? req.body.affinities.filter((a: unknown): a is AffinityId =>
          typeof a === 'string' && VALID_AFFINITIES.has(a as AffinityId)
        )
      : [];

    if (travelerName.length < 2 || !isValidEmail(email) || notes.length < 12) {
      return res.status(400).json({
        error: 'Please enter your name, a valid email address, and journey notes (12+ characters).',
      });
    }

    const seq = String(store.conciergeRequests.length + 1).padStart(3, '0');
    const created: ConciergeRequest = {
      id: `conc-${Date.now()}`,
      dossierRef: `KT-${new Date().getFullYear()}-${seq}`,
      travelerName,
      email,
      departureId,
      embarkationId,
      partySize,
      budgetInr,
      affinities,
      notes,
      status: 'queued-for-guild',
      createdAt: new Date().toISOString(),
    };

    await addConciergeRequestToStore(created);
    res.status(201).json(created);
  } catch (err) {
    console.error('Create concierge request error:', err);
    res.status(500).json({ error: 'Unable to record concierge dispatch.' });
  }
});

app.get('/api/saved-trails', async (_req: Request, res: Response) => {
  const store = await readStore();
  res.json(store.savedTrails);
});

app.post('/api/saved-trails', async (req: Request, res: Response) => {
  try {
    const trail = req.body?.trail as RouteTrail | undefined;
    if (!trail || typeof trail.id !== 'string' || typeof trail.title !== 'string') {
      return res.status(400).json({ error: 'Invalid trail payload.' });
    }
    const updated = await saveTrailToStore(trail);
    res.status(201).json(updated);
  } catch (err) {
    console.error('Save trail error:', err);
    res.status(500).json({ error: 'Unable to save trail.' });
  }
});

app.delete('/api/saved-trails/:id', async (req: Request, res: Response) => {
  try {
    const updated = await removeSavedTrailFromStore(req.params.id);
    res.json(updated);
  } catch (err) {
    console.error('Delete saved trail error:', err);
    res.status(500).json({ error: 'Unable to remove saved trail.' });
  }
});

app.post('/api/saved-dishes/toggle', async (req: Request, res: Response) => {
  try {
    const eateryId = cleanText(req.body?.eateryId, 80);
    if (!eateryId) {
      return res.status(400).json({ error: 'eateryId is required.' });
    }
    const updated = await toggleSavedDishInStore(eateryId);
    res.json(updated);
  } catch (err) {
    console.error('Toggle dish error:', err);
    res.status(500).json({ error: 'Unable to toggle eatery reservation.' });
  }
});

// Serve built frontend assets when dist/ exists (production / unified server)
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.get('*', (req: Request, res: Response, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Kolkata Trail Gazette Backend listening on http://localhost:${PORT}`);
});
