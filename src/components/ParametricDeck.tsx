import { ChevronDown, Clock, Compass, MapPin } from 'lucide-react';
import {
  AFFINITY_OPTIONS,
  DEPARTURE_OPTIONS,
  EMBARKATION_OPTIONS,
} from '../data/kolkataData';
import type { AffinityId, DepartureId, EmbarkationId, RouteTrail } from '../types/gazette';

interface ParametricDeckProps {
  trails: RouteTrail[];
  departureId: DepartureId;
  embarkationId: EmbarkationId;
  affinities: AffinityId[];
  activeTrailId: string;
  onDepartureChange: (id: DepartureId) => void;
  onEmbarkationChange: (id: EmbarkationId) => void;
  onToggleAffinity: (id: AffinityId) => void;
  onSelectPresetTrail: (trailId: string) => void;
}

export function ParametricDeck({
  trails,
  departureId,
  embarkationId,
  affinities,
  activeTrailId,
  onDepartureChange,
  onEmbarkationChange,
  onToggleAffinity,
  onSelectPresetTrail,
}: ParametricDeckProps) {
  return (
    <section
      id="curated-trails"
      className="max-w-[1440px] mx-auto w-full px-5 md:px-12 -mt-2 relative z-20"
    >
      <div className="bg-white/95 backdrop-blur-xl border border-[#d5c4ac]/70 shadow-[0_14px_36px_-10px_rgba(125,87,0,0.12)] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Departure Haven */}
          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label
              htmlFor="departure-select"
              className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#514533] flex items-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5 text-[#7d5700]" />
              <span>Departure Haven</span>
            </label>
            <div className="relative">
              <select
                id="departure-select"
                value={departureId}
                onChange={(e) => onDepartureChange(e.target.value as DepartureId)}
                className="w-full appearance-none bg-[#f7f3ef] hover:bg-[#ece7e4]/70 transition-colors font-[family-name:var(--font-sans)] text-[13px] font-medium text-[#1c1b1a] py-2.5 pl-4 pr-9 rounded-full border border-[#d5c4ac]/60 focus:outline-none focus:border-[#7d5700] cursor-pointer"
              >
                {DEPARTURE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#837561] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Embarkation Hour */}
          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label
              htmlFor="embarkation-select"
              className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#514533] flex items-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5 text-[#ac3320]" />
              <span>Embarkation Hour</span>
            </label>
            <div className="relative">
              <select
                id="embarkation-select"
                value={embarkationId}
                onChange={(e) => onEmbarkationChange(e.target.value as EmbarkationId)}
                className="w-full appearance-none bg-[#f7f3ef] hover:bg-[#ece7e4]/70 transition-colors font-[family-name:var(--font-sans)] text-[13px] font-medium text-[#1c1b1a] py-2.5 pl-4 pr-9 rounded-full border border-[#d5c4ac]/60 focus:outline-none focus:border-[#7d5700] cursor-pointer"
              >
                {EMBARKATION_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#837561] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Curated Affinities Interactive Filter Controls */}
          <div className="md:col-span-6 flex flex-col gap-1.5">
            <span className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#514533] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#f5b014]" />
              <span>Curated Affinities</span>
            </span>
            <div className="flex flex-wrap gap-2 items-center">
              {AFFINITY_OPTIONS.map((affinity) => {
                const isActive = affinities.includes(affinity.id);
                return (
                  <button
                    key={affinity.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onToggleAffinity(affinity.id)}
                    className={`px-3.5 py-1.5 rounded-full font-[family-name:var(--font-sans)] text-[13px] border transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7d5700] ${
                      isActive
                        ? `${affinity.activeClass} shadow-sm`
                        : 'bg-[#f7f3ef] text-[#514533] border-[#d5c4ac]/60 hover:bg-white hover:text-[#1c1b1a]'
                    }`}
                  >
                    {affinity.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Curated Trail Dossier Switcher */}
        <div className="pt-3 border-t border-[#d5c4ac]/40 flex flex-wrap items-center justify-between gap-2">
          <span className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#837561]">
            Curated Gazette Dossiers
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {trails.map((trail) => {
              const selected = trail.id === activeTrailId;
              const shortLabel =
                trail.id === 'boi-para-ghat'
                  ? 'North Boi-Para'
                  : trail.id === 'dawn-river-circuit'
                    ? 'Hooghly Dawn'
                    : trail.id === 'victorian-maidan'
                      ? 'Victorian Maidan'
                      : trail.title.slice(0, 20);
              return (
                <button
                  key={trail.id}
                  type="button"
                  onClick={() => onSelectPresetTrail(trail.id)}
                  className={`px-3.5 py-1.5 rounded-lg font-[family-name:var(--font-sans)] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    selected
                      ? 'bg-[#1c1b1a] text-white border-[#1c1b1a]'
                      : 'bg-[#f7f3ef] text-[#514533] border-[#d5c4ac]/50 hover:bg-[#ece7e4]'
                  }`}
                >
                  {trail.dossierNumber.replace('Route ', '')} · {shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
