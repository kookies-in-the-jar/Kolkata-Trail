export type DepartureId =
  | 'park-street'
  | 'howrah'
  | 'college-street'
  | 'victoria'
  | 'kumartuli';

export type EmbarkationId = '0630' | '0930' | '1400' | '1730';

export type AffinityId =
  | 'colonial-architecture'
  | 'yellow-taxi'
  | 'river-sunrise'
  | 'bohemian-adda'
  | 'literary-bookstalls';

export type TransportMode = 'tram' | 'walk' | 'taxi' | 'ferry';

export interface RouteStop {
  id: string;
  legNumber: number;
  offsetMinutes: number;
  roleLabel: string;
  title: string;
  description: string;
  transportMode: TransportMode;
  transportLabel: string;
  durationLabel: string;
  fareInr: number;
  passNote?: string;
  accentColor: 'yellow' | 'terracotta' | 'blue' | 'emerald';
  mapX: number;
  mapY: number;
  shortMapName: string;
  mapSubtitle: string;
  galleryImages?: Array<{
    src: string;
    alt: string;
    caption: string;
  }>;
  bannerImage?: {
    src: string;
    alt: string;
    title: string;
    subtitle: string;
  };
}

export interface BudgetLineItem {
  label: string;
  amountInr: number;
  highlighted?: boolean;
}

export interface RouteTrail {
  id: string;
  dossierNumber: string;
  archiveSource: string;
  title: string;
  subtitle: string;
  departureId: DepartureId;
  embarkationId: EmbarkationId;
  affinities: AffinityId[];
  totalHours: string;
  distanceKm: string;
  paceIndex: string;
  paceSubtext: string;
  totalBudgetInr: number;
  usdEstimate: string;
  svgRoutePath: string;
  stops: RouteStop[];
  budgetItems: BudgetLineItem[];
  recommendedEateryIds: string[];
}

export interface Eatery {
  id: string;
  district: string;
  established: string;
  priceForTwo: number;
  proximityLabel: string;
  name: string;
  description: string;
  signaturePairing: string;
  hours: string;
  imageSrc?: string;
  imageAlt?: string;
  specimenQuote?: string;
  accentTheme: 'yellow' | 'blue' | 'terracotta';
  trailIds: string[];
}

export interface FieldMemory {
  id: string;
  year: string;
  neighborhood: string;
  author: string;
  title: string;
  excerpt: string;
  landmarkTag: string;
  isUserSubmitted?: boolean;
}

export interface MapLandmark {
  id: string;
  name: string;
  subtitle: string;
  era: string;
  architecturalStyle: string;
  x: number;
  y: number;
  category: 'monument' | 'bridge' | 'ghat' | 'library';
}

export interface ConciergeRequest {
  id: string;
  dossierRef: string;
  travelerName: string;
  email: string;
  departureId: DepartureId;
  embarkationId: EmbarkationId;
  partySize: number;
  budgetInr: number;
  affinities: AffinityId[];
  notes: string;
  status: 'received' | 'queued-for-guild';
  createdAt: string;
}

export interface BackendHealth {
  ok: boolean;
  service: string;
  geminiEnabled: boolean;
  counts: {
    trails: number;
    eateries: number;
    memories: number;
    savedTrails: number;
    savedDishes: number;
    conciergeRequests: number;
  };
}

export interface GazetteBootstrapPayload {
  trails: RouteTrail[];
  eateries: Eatery[];
  memories: FieldMemory[];
  savedTrails: RouteTrail[];
  savedDishIds: string[];
  conciergeRequests: ConciergeRequest[];
}

export interface OrchestrateResult {
  trail: RouteTrail;
  source: 'gemini' | 'gazette-engine';
  note?: string;
}

export interface VisionMatchResult {
  matchedTone: string;
  summary: string;
  recommendedPrompt: string;
  recommendedTrailId: string;
  source: 'gemini' | 'archival-matcher';
}
