import {
  Bookmark,
  Camera,
  Check,
  Copy,
  Feather,
  FileText,
  Printer,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useState } from 'react';
import { ALL_EATERIES, ASSETS, EMBARKATION_OPTIONS, formatMinutesAsClock } from '../data/kolkataData';
import type { FieldMemory, RouteTrail } from '../types/gazette';
import { ResilientImage } from './ResilientImage';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

function ModalShell({
  title,
  subtitle,
  onClose,
  children,
  maxWidthClass = 'max-w-2xl',
}: ModalShellProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClass} bg-[#fdf8f5] border border-[#d5c4ac] rounded-3xl shadow-2xl overflow-hidden max-h-[88vh] flex flex-col`}
      >
        <div className="px-6 py-4 bg-white border-b border-[#d5c4ac]/50 flex items-start justify-between gap-4">
          <div>
            {subtitle && (
              <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-widest text-[#ac3320] font-bold">
                {subtitle}
              </p>
            )}
            <h3 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-semibold text-[#1c1b1a]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-full border border-[#d5c4ac]/60 bg-[#f7f3ef] hover:bg-[#ece7e4] flex items-center justify-center text-[#514533] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto space-y-5">{children}</div>
      </div>
    </div>
  );
}

/* 1. Vision Landmark Discovery Modal */
interface VisionModalProps {
  onClose: () => void;
  onSelectLandmarkPrompt: (promptText: string, trailId: string) => void;
}

const VISION_PLATES = [
  {
    id: 'plate-howrah',
    label: 'Howrah Cantilever Span',
    prompt: 'Dawn ferry across Hooghly River beneath Howrah Bridge to Kumartuli',
    trailId: 'dawn-river-circuit',
    image: ASSETS.howrahBridge,
  },
  {
    id: 'plate-taxi',
    label: 'Yellow Ambassador & Boi-Para',
    prompt: 'Classic yellow Ambassador taxi from Park Street to College Street bookstalls',
    trailId: 'boi-para-ghat',
    image: ASSETS.yellowTaxi,
  },
  {
    id: 'plate-victoria',
    label: 'Victoria Memorial Dome',
    prompt: 'Victoria Memorial Makrana marble gardens and Park Street heritage tea salons',
    trailId: 'victorian-maidan',
    image: ASSETS.victoriaMemorial,
  },
  {
    id: 'plate-coffee',
    label: 'College Street Coffee House',
    prompt: 'Literary adda at Indian Coffee House, Paramount Sherbets & North Kolkata tramlines',
    trailId: 'boi-para-ghat',
    image: ASSETS.coffeeHouse,
  },
];

export function VisionDiscoveryModal({ onClose, onSelectLandmarkPrompt }: VisionModalProps) {
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <ModalShell
      title="Visual Landmark Route Matcher"
      subtitle="Architectural Plate Recognition"
      onClose={onClose}
    >
      <p className="font-[family-name:var(--font-serif)] text-sm text-[#514533]">
        Upload a photograph of a Kolkata doorway, tramline, or monument—or select an archival
        plate below—to synthesize a matching heritage route.
      </p>

      {/* File Upload Dropzone */}
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#d5c4ac] hover:border-[#7d5700] bg-white rounded-2xl p-6 text-center cursor-pointer transition-colors">
        <Upload className="w-6 h-6 text-[#7d5700] mb-2" />
        <span className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[#1c1b1a]">
          {uploadedFileName ? `Loaded: ${uploadedFileName}` : 'Choose a landmark photograph'}
        </span>
        <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#837561] mt-1">
          JPG, PNG, or WEBP archival snapshots
        </span>
        <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
      </label>

      {previewUrl && (
        <div className="bg-white border border-[#d5c4ac]/60 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
          <img
            src={previewUrl}
            alt="Uploaded architectural reference"
            className="w-28 h-20 object-cover rounded-xl border border-[#d5c4ac]/50 shrink-0"
          />
          <div className="flex-1 text-center sm:text-left">
            <p className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[#1c1b1a]">
              Architectural tone matched: Central Calcutta Heritage
            </p>
            <p className="font-[family-name:var(--font-serif)] text-xs text-[#514533] mt-0.5">
              Pairs with College Street Boi-Para, Marble Palace &amp; Strand Road.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectLandmarkPrompt(
                'Heritage facades matched from uploaded landmark photograph via Park Street and College Street',
                'boi-para-ghat'
              );
              onClose();
            }}
            className="px-4 py-2 rounded-full bg-[#ac3320] text-white font-[family-name:var(--font-sans)] text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            Build Route
          </button>
        </div>
      )}

      {/* Quick Archival Plates */}
      <div>
        <h4 className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#837561] mb-3 flex items-center gap-1.5">
          <Camera className="w-3.5 h-3.5 text-[#2b6cb0]" />
          <span>Or Match From Archival Plates</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {VISION_PLATES.map((plate) => (
            <button
              key={plate.id}
              type="button"
              onClick={() => {
                onSelectLandmarkPrompt(plate.prompt, plate.trailId);
                onClose();
              }}
              className="group flex items-center gap-3 p-2.5 bg-white hover:bg-[#f7f3ef] border border-[#d5c4ac]/60 rounded-xl text-left transition-colors cursor-pointer"
            >
              <div className="w-16 h-14 rounded-lg overflow-hidden shrink-0">
                <ResilientImage
                  src={plate.image}
                  alt={plate.label}
                  fallbackTitle={plate.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="min-w-0">
                <div className="font-[family-name:var(--font-display)] text-sm font-semibold text-[#1c1b1a] truncate">
                  {plate.label}
                </div>
                <div className="font-[family-name:var(--font-sans)] text-xs text-[#7d5700] font-medium mt-0.5">
                  Synthesize Route →
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </ModalShell>
  );
}

/* 2. Export Folio Modal */
interface ExportFolioModalProps {
  trail: RouteTrail;
  savedDishIds: string[];
  onClose: () => void;
}

export function ExportFolioModal({ trail, savedDishIds, onClose }: ExportFolioModalProps) {
  const [copied, setCopied] = useState(false);
  const embarkOption =
    EMBARKATION_OPTIONS.find((e) => e.id === trail.embarkationId) ?? EMBARKATION_OPTIONS[0];
  const savedEateries = ALL_EATERIES.filter((e) => savedDishIds.includes(e.id));

  const buildPlainText = () => {
    const lines = [
      `KOLKATA TRAIL — ${trail.dossierNumber.toUpperCase()}`,
      trail.title,
      `${trail.totalHours} · ${trail.distanceKm} · Est. Budget ₹${trail.totalBudgetInr}`,
      '',
      'ITINERARY TIMETABLE:',
      ...trail.stops.map(
        (s) =>
          `${formatMinutesAsClock(embarkOption.startMinutes + s.offsetMinutes)} | Leg ${s.legNumber}: ${s.title} (${s.transportLabel})`
      ),
      '',
      ...(savedEateries.length > 0
        ? [
            'RESERVED CULINARY STOPS:',
            ...savedEateries.map((e) => `- ${e.name}: ${e.signaturePairing} (₹${e.priceForTwo} for two)`),
          ]
        : []),
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <ModalShell
      title={trail.title}
      subtitle={`${trail.dossierNumber} · Printable Gazette Folio`}
      onClose={onClose}
    >
      <div className="bg-white border border-[#d5c4ac] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#d5c4ac]/40 font-[family-name:var(--font-mono)] text-xs text-[#514533] tabular-nums">
          <span>{trail.totalHours} · {trail.distanceKm}</span>
          <span>Pace: {trail.paceIndex}</span>
          <span className="font-bold text-[#ac3320]">Total: ₹{trail.totalBudgetInr}</span>
        </div>

        <ol className="space-y-3">
          {trail.stops.map((stop) => (
            <li key={stop.id} className="flex items-start justify-between gap-4 text-sm">
              <div>
                <span className="font-[family-name:var(--font-mono)] text-xs font-bold text-[#7d5700] tabular-nums">
                  {formatMinutesAsClock(embarkOption.startMinutes + stop.offsetMinutes)} · Leg {stop.legNumber}
                </span>
                <p className="font-[family-name:var(--font-display)] font-semibold text-[#1c1b1a]">
                  {stop.title}
                </p>
                <p className="font-[family-name:var(--font-serif)] text-xs text-[#514533]">
                  {stop.transportLabel}
                </p>
              </div>
              <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#1c1b1a] tabular-nums shrink-0">
                {stop.fareInr > 0 ? `₹${stop.fareInr}` : 'Walk'}
              </span>
            </li>
          ))}
        </ol>

        {savedEateries.length > 0 && (
          <div className="pt-3 border-t border-[#d5c4ac]/40">
            <h4 className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#837561] mb-2">
              Saved Culinary Pairings
            </h4>
            <ul className="space-y-1 text-sm font-[family-name:var(--font-serif)] text-[#514533]">
              {savedEateries.map((e) => (
                <li key={e.id} className="flex justify-between gap-3">
                  <span>
                    <strong className="text-[#1c1b1a]">{e.name}</strong> — {e.signaturePairing}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums">
                    ₹{e.priceForTwo}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="px-4 py-2 rounded-full border border-[#d5c4ac] bg-white hover:bg-[#f7f3ef] text-[#1c1b1a] font-[family-name:var(--font-sans)] text-sm font-semibold flex items-center gap-2 cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#256a51]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied Folio' : 'Copy Itinerary Text'}</span>
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-5 py-2 rounded-full bg-[#1c1b1a] hover:bg-[#31302e] text-white font-[family-name:var(--font-sans)] text-sm font-semibold flex items-center gap-2 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print Broadsheet</span>
        </button>
      </div>
    </ModalShell>
  );
}

/* 3. Saved Trails Modal */
interface SavedTrailsModalProps {
  savedTrails: RouteTrail[];
  onLoadTrail: (trail: RouteTrail) => void;
  onRemoveTrail: (trailId: string) => void;
  onClose: () => void;
}

export function SavedTrailsModal({
  savedTrails,
  onLoadTrail,
  onRemoveTrail,
  onClose,
}: SavedTrailsModalProps) {
  return (
    <ModalShell
      title="Saved Calcutta Passages"
      subtitle="Personal Travel Folio"
      onClose={onClose}
    >
      {savedTrails.length === 0 ? (
        <p className="font-[family-name:var(--font-serif)] text-sm text-[#514533] py-6 text-center">
          No itineraries saved yet. Select “Save Route” on any curated passage to keep it here.
        </p>
      ) : (
        <div className="space-y-3">
          {savedTrails.map((trail) => (
            <div
              key={trail.id}
              className="bg-white border border-[#d5c4ac]/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#ac3320] font-bold">
                  {trail.dossierNumber} · ₹{trail.totalBudgetInr}
                </span>
                <h4 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#1c1b1a]">
                  {trail.title}
                </h4>
                <p className="font-[family-name:var(--font-sans)] text-xs text-[#514533]">
                  {trail.totalHours} · {trail.distanceKm} · {trail.stops.length} stops
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onLoadTrail(trail);
                    onClose();
                  }}
                  className="px-4 py-2 rounded-full bg-[#f5b014] hover:bg-[#ffba2c] text-[#271900] font-[family-name:var(--font-sans)] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Open Route</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveTrail(trail.id)}
                  aria-label={`Remove ${trail.title}`}
                  className="p-2 rounded-full border border-[#d5c4ac]/60 text-[#837561] hover:text-[#ac3320] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </ModalShell>
  );
}

/* 4. Submit Field Memory Modal */
interface SubmitMemoryModalProps {
  onClose: () => void;
  onSubmitMemory: (memory: Omit<FieldMemory, 'id'>) => void;
}

export function SubmitMemoryModal({ onClose, onSubmitMemory }: SubmitMemoryModalProps) {
  const [title, setTitle] = useState('');
  const [neighborhood, setNeighborhood] = useState('College Street');
  const [author, setAuthor] = useState('');
  const [landmarkTag, setLandmarkTag] = useState('Tram Route 24');
  const [excerpt, setExcerpt] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !excerpt.trim()) return;
    onSubmitMemory({
      year: '2026',
      neighborhood: neighborhood.trim() || 'Calcutta',
      author: author.trim() || 'Visiting Chronicler',
      title: title.trim(),
      excerpt: excerpt.trim(),
      landmarkTag: landmarkTag.trim() || 'Heritage Walk',
      isUserSubmitted: true,
    });
    onClose();
  };

  return (
    <ModalShell
      title="Submit a Field Memory"
      subtitle="Kolkata Heritage Guild Dispatch"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="mem-neighborhood"
              className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#514533]"
            >
              Quarter / Neighborhood
            </label>
            <input
              id="mem-neighborhood"
              type="text"
              required
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              className="bg-white border border-[#d5c4ac] rounded-xl px-3.5 py-2 font-[family-name:var(--font-sans)] text-sm text-[#1c1b1a] focus:outline-none focus:border-[#7d5700]"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="mem-landmark"
              className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#514533]"
            >
              Landmark / Tea Bench
            </label>
            <input
              id="mem-landmark"
              type="text"
              value={landmarkTag}
              onChange={(e) => setLandmarkTag(e.target.value)}
              className="bg-white border border-[#d5c4ac] rounded-xl px-3.5 py-2 font-[family-name:var(--font-sans)] text-sm text-[#1c1b1a] focus:outline-none focus:border-[#7d5700]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="mem-title"
              className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#514533]"
            >
              Dispatch Headline
            </label>
            <input
              id="mem-title"
              type="text"
              required
              placeholder="e.g., Rain Shelter Beneath Esplanade Arcade"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-white border border-[#d5c4ac] rounded-xl px-3.5 py-2 font-[family-name:var(--font-sans)] text-sm text-[#1c1b1a] focus:outline-none focus:border-[#7d5700]"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="mem-author"
              className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#514533]"
            >
              Chronicler Name
            </label>
            <input
              id="mem-author"
              type="text"
              placeholder="Your name or initials"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="bg-white border border-[#d5c4ac] rounded-xl px-3.5 py-2 font-[family-name:var(--font-sans)] text-sm text-[#1c1b1a] focus:outline-none focus:border-[#7d5700]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="mem-excerpt"
            className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#514533]"
          >
            Field Note
          </label>
          <textarea
            id="mem-excerpt"
            rows={4}
            required
            placeholder="Describe a quiet bookstall, river ferry crossing, or architectural detail you encountered..."
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            className="bg-white border border-[#d5c4ac] rounded-xl px-3.5 py-2.5 font-[family-name:var(--font-serif)] text-sm text-[#1c1b1a] focus:outline-none focus:border-[#7d5700]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-[#d5c4ac] text-[#514533] font-[family-name:var(--font-sans)] text-sm font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-[#ac3320] hover:bg-[#8b1a0b] text-white font-[family-name:var(--font-sans)] text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <Feather className="w-4 h-4" />
            <span>Archive Dispatch</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 5. Field Journal Archive Modal */
interface ArchiveModalProps {
  memories: FieldMemory[];
  onClose: () => void;
  onOpenSubmit: () => void;
}

export function FieldArchiveModal({ memories, onClose, onOpenSubmit }: ArchiveModalProps) {
  return (
    <ModalShell
      title="Field Journal Archive (1924–2026)"
      subtitle="Calcutta Architectural & Literary Ledger"
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        {memories.map((entry) => (
          <article
            key={entry.id}
            className="bg-white border border-[#d5c4ac]/60 rounded-2xl p-5 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider">
              <span className="text-[#ac3320] font-bold">
                {entry.year} · {entry.neighborhood}
              </span>
              <span className="text-[#7d5700]">{entry.landmarkTag}</span>
            </div>
            <h4 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#1c1b1a]">
              {entry.title}
            </h4>
            <p className="font-[family-name:var(--font-serif)] text-sm leading-relaxed text-[#514533]">
              {entry.excerpt}
            </p>
            <p className="font-[family-name:var(--font-sans)] text-xs text-[#837561] pt-1">
              Recorded by {entry.author}
              {entry.isUserSubmitted ? ' · Reader Dispatch' : ''}
            </p>
          </article>
        ))}
      </div>

      <div className="flex justify-between items-center pt-2 border-t border-[#d5c4ac]/40">
        <span className="font-[family-name:var(--font-mono)] text-xs text-[#837561] flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" />
          <span>{memories.length} field entries indexed</span>
        </span>
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenSubmit();
          }}
          className="px-4 py-2 rounded-full bg-[#ac3320] text-white font-[family-name:var(--font-sans)] text-xs font-bold cursor-pointer"
        >
          Add Your Dispatch
        </button>
      </div>
    </ModalShell>
  );
}
