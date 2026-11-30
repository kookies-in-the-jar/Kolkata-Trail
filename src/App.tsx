import { useEffect, useRef, useState } from 'react';
import { BackendDeskSection } from './components/BackendDeskSection';
import { EpicureanStops } from './components/EpicureanStops';
import { FieldDispatchSection } from './components/FieldDispatchSection';
import { Header, type NavSectionId } from './components/Header';
import { HeroGazette } from './components/HeroGazette';
import { ItineraryEngine } from './components/ItineraryEngine';
import {
  ExportFolioModal,
  FieldArchiveModal,
  SavedTrailsModal,
  SubmitMemoryModal,
  VisionDiscoveryModal,
} from './components/Modals';
import { ParametricDeck } from './components/ParametricDeck';
import {
  ALL_EATERIES,
  CURATED_TRAILS,
  INITIAL_FIELD_MEMORIES,
  synthesizeRouteFromInputs,
} from './data/kolkataData';
import {
  createMemoryApi,
  fetchBackendHealth,
  fetchGazetteBootstrap,
  orchestrateRouteApi,
  removeSavedTrailApi,
  saveTrailApi,
  toggleSavedDishApi,
} from './services/gazetteApi';
import type {
  AffinityId,
  BackendHealth,
  ConciergeRequest,
  DepartureId,
  Eatery,
  EmbarkationId,
  FieldMemory,
  RouteTrail,
} from './types/gazette';

const STORAGE_SAVED_TRAILS = 'kolkata_trail_saved_routes_v1';
const STORAGE_SAVED_DISHES = 'kolkata_trail_saved_dishes_v1';
const STORAGE_FIELD_MEMORIES = 'kolkata_trail_field_memories_v1';

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSectionId>('itinerary-engine');

  // Multimodal Discovery & Parametric Console State
  const [prompt, setPrompt] = useState(
    'I want a misty morning around North Kolkata tramlines, old bookshops, and kathi rolls around noon with a ₹600 budget'
  );
  const [departureId, setDepartureId] = useState<DepartureId>('park-street');
  const [embarkationId, setEmbarkationId] = useState<EmbarkationId>('0930');
  const [affinities, setAffinities] = useState<AffinityId[]>([
    'colonial-architecture',
    'yellow-taxi',
    'river-sunrise',
  ]);

  // Backend-hydrated Gazette Catalog & Telemetry
  const [trails, setTrails] = useState<RouteTrail[]>(() => CURATED_TRAILS);
  const [eateries, setEateries] = useState<Eatery[]>(() => ALL_EATERIES);
  const [conciergeRequests, setConciergeRequests] = useState<ConciergeRequest[]>([]);
  const [backendHealth, setBackendHealth] = useState<BackendHealth | null>(null);
  const [backendOnline, setBackendOnline] = useState(false);

  // Active Synthesized Route & Selected Stop Sync
  const [activeTrail, setActiveTrail] = useState<RouteTrail>(() => CURATED_TRAILS[0]);
  const [selectedStopId, setSelectedStopId] = useState<string | null>(
    () => CURATED_TRAILS[0].stops[0]?.id ?? null
  );
  const [isOrchestrating, setIsOrchestrating] = useState(false);
  const [justUpdated, setJustUpdated] = useState(false);
  const [orchestrationSource, setOrchestrationSource] = useState<
    'gemini' | 'gazette-engine' | null
  >(null);

  // Persisted Collections
  const [savedTrails, setSavedTrails] = useState<RouteTrail[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_TRAILS);
      return raw ? (JSON.parse(raw) as RouteTrail[]) : [];
    } catch {
      return [];
    }
  });

  const [savedDishIds, setSavedDishIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_DISHES);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [memories, setMemories] = useState<FieldMemory[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_FIELD_MEMORIES);
      if (raw) {
        const parsed = JSON.parse(raw) as FieldMemory[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_FIELD_MEMORIES;
  });

  // Modals
  const [visionModalOpen, setVisionModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [savedModalOpen, setSavedModalOpen] = useState(false);
  const [submitMemoryOpen, setSubmitMemoryOpen] = useState(false);
  const [archiveModalOpen, setArchiveModalOpen] = useState(false);

  const promptInputRef = useRef<HTMLInputElement | null>(null);

  const refreshHealth = async () => {
    try {
      const health = await fetchBackendHealth();
      setBackendHealth(health);
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  };

  // Hydrate full Gazette store from Backend on mount
  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      try {
        const [bootstrap, health] = await Promise.all([
          fetchGazetteBootstrap(),
          fetchBackendHealth(),
        ]);
        if (!active) return;
        if (bootstrap.trails.length > 0) setTrails(bootstrap.trails);
        if (bootstrap.eateries.length > 0) setEateries(bootstrap.eateries);
        if (bootstrap.memories.length > 0) setMemories(bootstrap.memories);
        setSavedTrails(bootstrap.savedTrails);
        setSavedDishIds(bootstrap.savedDishIds);
        setConciergeRequests(bootstrap.conciergeRequests);
        setBackendHealth(health);
        setBackendOnline(true);
      } catch {
        if (!active) return;
        setBackendOnline(false);
      }
    };
    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_TRAILS, JSON.stringify(savedTrails));
    } catch {
      // ignore
    }
  }, [savedTrails]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_DISHES, JSON.stringify(savedDishIds));
    } catch {
      // ignore
    }
  }, [savedDishIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FIELD_MEMORIES, JSON.stringify(memories));
    } catch {
      // ignore
    }
  }, [memories]);

  // Close any open modal on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setVisionModalOpen(false);
        setExportModalOpen(false);
        setSavedModalOpen(false);
        setSubmitMemoryOpen(false);
        setArchiveModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const applyRouteSynthesis = (overrides?: {
    prompt?: string;
    departureId?: DepartureId;
    embarkationId?: EmbarkationId;
    affinities?: AffinityId[];
    preferredTrailId?: string;
  }) => {
    const customPreset = overrides?.preferredTrailId
      ? trails.find((t) => t.id === overrides.preferredTrailId)
      : undefined;

    const nextTrail =
      customPreset && !CURATED_TRAILS.some((c) => c.id === customPreset.id)
        ? {
            ...customPreset,
            departureId: overrides?.departureId ?? departureId,
            embarkationId: overrides?.embarkationId ?? embarkationId,
            affinities: overrides?.affinities ?? affinities,
          }
        : synthesizeRouteFromInputs({
            prompt: overrides?.prompt ?? prompt,
            departureId: overrides?.departureId ?? departureId,
            embarkationId: overrides?.embarkationId ?? embarkationId,
            affinities: overrides?.affinities ?? affinities,
            preferredTrailId: overrides?.preferredTrailId,
          });
    setActiveTrail(nextTrail);
    setSelectedStopId(nextTrail.stops[0]?.id ?? null);
  };

  const handleOrchestrate = async () => {
    setIsOrchestrating(true);
    try {
      const result = await orchestrateRouteApi({
        prompt,
        departureId,
        embarkationId,
        affinities,
      });
      setActiveTrail(result.trail);
      setSelectedStopId(result.trail.stops[0]?.id ?? null);
      setOrchestrationSource(result.source);
      setBackendOnline(true);
    } catch {
      applyRouteSynthesis();
      setOrchestrationSource('gazette-engine');
    } finally {
      setIsOrchestrating(false);
      setJustUpdated(true);
      window.setTimeout(() => setJustUpdated(false), 1800);
    }
  };

  const handleDepartureChange = (nextDeparture: DepartureId) => {
    setDepartureId(nextDeparture);
    applyRouteSynthesis({ departureId: nextDeparture, preferredTrailId: activeTrail.id });
  };

  const handleEmbarkationChange = (nextEmbarkation: EmbarkationId) => {
    setEmbarkationId(nextEmbarkation);
    applyRouteSynthesis({ embarkationId: nextEmbarkation, preferredTrailId: activeTrail.id });
  };

  const handleToggleAffinity = (id: AffinityId) => {
    const next = affinities.includes(id)
      ? affinities.filter((item) => item !== id)
      : [...affinities, id];
    setAffinities(next);
    applyRouteSynthesis({ affinities: next, preferredTrailId: activeTrail.id });
  };

  const handleSelectPresetTrail = (trailId: string) => {
    const preset = trails.find((t) => t.id === trailId);
    if (!preset) return;
    setDepartureId(preset.departureId);
    setEmbarkationId(preset.embarkationId);
    setAffinities(preset.affinities);
    setActiveTrail(preset);
    setSelectedStopId(preset.stops[0]?.id ?? null);
  };

  const handleSelectVignetteTrail = (trailId: string) => {
    handleSelectPresetTrail(trailId);
    document.getElementById('itinerary-engine')?.scrollIntoView({ behavior: 'smooth' });
    setActiveNav('itinerary-engine');
  };

  const handleNavigate = (section: NavSectionId) => {
    setActiveNav(section);
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePlanJourney = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      promptInputRef.current?.focus();
    }, 350);
  };

  const isTrailSaved = savedTrails.some((t) => t.id === activeTrail.id);

  const handleToggleSaveRoute = async () => {
    const optimisticNext = isTrailSaved
      ? savedTrails.filter((t) => t.id !== activeTrail.id)
      : [activeTrail, ...savedTrails.filter((t) => t.id !== activeTrail.id)];
    setSavedTrails(optimisticNext);

    try {
      const synced = isTrailSaved
        ? await removeSavedTrailApi(activeTrail.id)
        : await saveTrailApi(activeTrail);
      setSavedTrails(synced);
      void refreshHealth();
    } catch {
      // keep optimistic local state
    }
  };

  const handleRemoveSavedTrail = async (id: string) => {
    setSavedTrails((prev) => prev.filter((item) => item.id !== id));
    try {
      const synced = await removeSavedTrailApi(id);
      setSavedTrails(synced);
      void refreshHealth();
    } catch {
      // keep optimistic local state
    }
  };

  const handleToggleSaveDish = async (eateryId: string) => {
    setSavedDishIds((prev) =>
      prev.includes(eateryId) ? prev.filter((id) => id !== eateryId) : [...prev, eateryId]
    );
    try {
      const synced = await toggleSavedDishApi(eateryId);
      setSavedDishIds(synced);
      void refreshHealth();
    } catch {
      // keep optimistic local state
    }
  };

  const handleAddMemory = async (newMem: Omit<FieldMemory, 'id'>) => {
    try {
      const created = await createMemoryApi(newMem);
      setMemories((prev) => [created, ...prev]);
      void refreshHealth();
    } catch {
      const created: FieldMemory = {
        ...newMem,
        id: `mem-${Date.now()}`,
      };
      setMemories((prev) => [created, ...prev]);
    }
    setArchiveModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fdf8f5] text-[#1c1b1a]">
      <Header
        activeSection={activeNav}
        onNavigate={handleNavigate}
        onPlanJourney={handlePlanJourney}
      />

      <main className="w-full pt-16 md:pt-20 flex-1 flex flex-col">
        <HeroGazette
          prompt={prompt}
          onPromptChange={setPrompt}
          onOrchestrate={handleOrchestrate}
          onSelectVignetteTrail={handleSelectVignetteTrail}
          onOpenVisionModal={() => setVisionModalOpen(true)}
          isOrchestrating={isOrchestrating}
          justUpdated={justUpdated}
          orchestrationSource={orchestrationSource}
          promptInputRef={promptInputRef}
        />

        <ParametricDeck
          trails={trails}
          departureId={departureId}
          embarkationId={embarkationId}
          affinities={affinities}
          activeTrailId={activeTrail.id}
          onDepartureChange={handleDepartureChange}
          onEmbarkationChange={handleEmbarkationChange}
          onToggleAffinity={handleToggleAffinity}
          onSelectPresetTrail={handleSelectPresetTrail}
        />

        <ItineraryEngine
          trail={activeTrail}
          selectedStopId={selectedStopId}
          onSelectStop={setSelectedStopId}
          isSaved={isTrailSaved}
          savedTrailsCount={savedTrails.length}
          onToggleSaveRoute={handleToggleSaveRoute}
          onOpenExportModal={() => setExportModalOpen(true)}
          onOpenSavedDrawer={() => setSavedModalOpen(true)}
        />

        <EpicureanStops
          eateries={eateries}
          activeTrailId={activeTrail.id}
          activeTrailDossierNumber={activeTrail.dossierNumber}
          savedDishIds={savedDishIds}
          onToggleSaveDish={handleToggleSaveDish}
        />

        <FieldDispatchSection
          memoriesCount={memories.length}
          onOpenSubmitMemory={() => setSubmitMemoryOpen(true)}
          onOpenArchiveDrawer={() => setArchiveModalOpen(true)}
        />

        <BackendDeskSection
          trails={trails}
          conciergeRequests={conciergeRequests}
          backendHealth={backendHealth}
          backendOnline={backendOnline}
          onConciergeCreated={(created) => {
            setConciergeRequests((prev) => [created, ...prev]);
            void refreshHealth();
          }}
          onTrailCreated={(created) => {
            setTrails((prev) => [...prev, created]);
            setActiveTrail(created);
            setSelectedStopId(created.stops[0]?.id ?? null);
            void refreshHealth();
          }}
          onEateryCreated={(created) => {
            setEateries((prev) => [...prev, created]);
            void refreshHealth();
          }}
          onSelectTrail={(trailId) => {
            handleSelectPresetTrail(trailId);
            document.getElementById('itinerary-engine')?.scrollIntoView({ behavior: 'smooth' });
            setActiveNav('itinerary-engine');
          }}
        />
      </main>

      <footer className="w-full bg-[#f7f3ef] border-t border-[#d5c4ac]/60 mt-8">
        <div className="max-w-[1440px] mx-auto px-5 md:px-12 py-7 flex flex-col md:flex-row items-center justify-between gap-4 text-[#514533]">
          <div className="font-[family-name:var(--font-mono)] text-xs">
            Calcutta 24°C · Hooghly Mist · Lat 22.5726° N
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-widest">
            <span>Folio No. 1928</span>
            <button
              type="button"
              onClick={() => setArchiveModalOpen(true)}
              className="hover:text-[#7d5700] transition-colors cursor-pointer"
            >
              Heritage Archives
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('backend-desk')}
              className="hover:text-[#7d5700] transition-colors cursor-pointer"
            >
              Concierge Desk
            </button>
            <span>Bengal Gazette Press</span>
          </div>
          <div className="font-[family-name:var(--font-mono)] text-[11px] text-[#837561]">
            © Kolkata Trail · Architectural Gazette
          </div>
        </div>
      </footer>

      {/* Interactive Modals */}
      {visionModalOpen && (
        <VisionDiscoveryModal
          onClose={() => setVisionModalOpen(false)}
          onSelectLandmarkPrompt={(nextPrompt, trailId) => {
            setPrompt(nextPrompt);
            handleSelectPresetTrail(trailId);
            document.getElementById('itinerary-engine')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      )}

      {exportModalOpen && (
        <ExportFolioModal
          trail={activeTrail}
          eateries={eateries}
          savedDishIds={savedDishIds}
          onClose={() => setExportModalOpen(false)}
        />
      )}

      {savedModalOpen && (
        <SavedTrailsModal
          savedTrails={savedTrails}
          onLoadTrail={(loaded) => {
            setActiveTrail(loaded);
            setDepartureId(loaded.departureId);
            setEmbarkationId(loaded.embarkationId);
            setAffinities(loaded.affinities);
            setSelectedStopId(loaded.stops[0]?.id ?? null);
          }}
          onRemoveTrail={handleRemoveSavedTrail}
          onClose={() => setSavedModalOpen(false)}
        />
      )}

      {submitMemoryOpen && (
        <SubmitMemoryModal
          onClose={() => setSubmitMemoryOpen(false)}
          onSubmitMemory={handleAddMemory}
        />
      )}

      {archiveModalOpen && (
        <FieldArchiveModal
          memories={memories}
          onClose={() => setArchiveModalOpen(false)}
          onOpenSubmit={() => setSubmitMemoryOpen(true)}
        />
      )}
    </div>
  );
}
