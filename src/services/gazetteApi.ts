import type {
  AffinityId,
  BackendHealth,
  ConciergeRequest,
  DepartureId,
  Eatery,
  EmbarkationId,
  FieldMemory,
  GazetteBootstrapPayload,
  OrchestrateResult,
  RouteTrail,
  TransportMode,
  VisionMatchResult,
} from '../types/gazette';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data as T;
}

export function fetchBackendHealth(): Promise<BackendHealth> {
  return requestJson<BackendHealth>('/api/health');
}

export function fetchGazetteBootstrap(): Promise<GazetteBootstrapPayload> {
  return requestJson<GazetteBootstrapPayload>('/api/gazette');
}

export function orchestrateRouteApi(payload: {
  prompt: string;
  departureId: DepartureId;
  embarkationId: EmbarkationId;
  affinities: AffinityId[];
  preferredTrailId?: string;
}): Promise<OrchestrateResult> {
  return requestJson<OrchestrateResult>('/api/routes/orchestrate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function matchVisionPlateApi(payload: {
  fileName: string;
  imageDataUrl?: string;
}): Promise<VisionMatchResult> {
  return requestJson<VisionMatchResult>('/api/vision/match', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function createMemoryApi(payload: Omit<FieldMemory, 'id'>): Promise<FieldMemory> {
  return requestJson<FieldMemory>('/api/memories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function saveTrailApi(trail: RouteTrail): Promise<RouteTrail[]> {
  return requestJson<RouteTrail[]>('/api/saved-trails', {
    method: 'POST',
    body: JSON.stringify({ trail }),
  });
}

export function removeSavedTrailApi(trailId: string): Promise<RouteTrail[]> {
  return requestJson<RouteTrail[]>(`/api/saved-trails/${encodeURIComponent(trailId)}`, {
    method: 'DELETE',
  });
}

export function toggleSavedDishApi(eateryId: string): Promise<string[]> {
  return requestJson<string[]>('/api/saved-dishes/toggle', {
    method: 'POST',
    body: JSON.stringify({ eateryId }),
  });
}

export function createConciergeRequestApi(payload: {
  travelerName: string;
  email: string;
  departureId: DepartureId;
  embarkationId: EmbarkationId;
  partySize: number;
  budgetInr: number;
  affinities: AffinityId[];
  notes: string;
}): Promise<ConciergeRequest> {
  return requestJson<ConciergeRequest>('/api/concierge', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function createTrailApi(payload: {
  title: string;
  subtitle: string;
  dossierNumber?: string;
  archiveSource?: string;
  departureId: DepartureId;
  embarkationId: EmbarkationId;
  affinities: AffinityId[];
  totalHours?: string;
  distanceKm?: string;
  paceIndex?: string;
  totalBudgetInr: number;
  stops: Array<{
    title: string;
    transportMode: TransportMode;
    durationLabel: string;
    fareInr: number;
    description: string;
  }>;
}): Promise<RouteTrail> {
  return requestJson<RouteTrail>('/api/trails', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function createEateryApi(payload: {
  name: string;
  district: string;
  established: string;
  priceForTwo: number;
  proximityLabel: string;
  signaturePairing: string;
  hours: string;
  accentTheme: Eatery['accentTheme'];
  trailId: string;
  description: string;
}): Promise<Eatery> {
  return requestJson<Eatery>('/api/eateries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
