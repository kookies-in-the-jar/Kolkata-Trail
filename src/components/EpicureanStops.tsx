import { Check, Clock, GlassWater, Landmark, Utensils } from 'lucide-react';
import { useState } from 'react';
import type { Eatery } from '../types/gazette';
import { ResilientImage } from './ResilientImage';

interface EpicureanStopsProps {
  eateries: Eatery[];
  activeTrailId: string;
  activeTrailDossierNumber: string;
  savedDishIds: string[];
  onToggleSaveDish: (eateryId: string) => void;
}

function EateryActionIcon({ theme }: { theme: Eatery['accentTheme'] }) {
  if (theme === 'blue') return <GlassWater className="w-4 h-4" />;
  return <Utensils className="w-4 h-4" />;
}

export function EpicureanStops({
  eateries,
  activeTrailId,
  activeTrailDossierNumber,
  savedDishIds,
  onToggleSaveDish,
}: EpicureanStopsProps) {
  const [filterMode, setFilterMode] = useState<'route' | 'all'>('route');

  const routeMatches = eateries.filter((e) => e.trailIds.includes(activeTrailId));
  const displayedEateries =
    filterMode === 'all'
      ? eateries
      : routeMatches.length >= 3
        ? routeMatches.slice(0, 3)
        : routeMatches.length > 0
          ? [...routeMatches, ...eateries.filter((e) => !routeMatches.includes(e))].slice(0, 3)
          : eateries.slice(0, 3);

  const shortDossier = activeTrailDossierNumber.replace('Route Dossier ', 'Route ');

  return (
    <section
      id="culinary-eateries"
      className="w-full bg-[#f7f3ef] py-12 border-t border-[#d5c4ac]/50 scroll-mt-20"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div className="space-y-1.5">
            <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#ac3320] font-bold uppercase tracking-widest">
              Gastronomic Adda &amp; Heritage Eateries
            </span>
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-[38px] leading-tight font-semibold text-[#1c1b1a]">
              Epicurean Stops Along Your Journey
            </h2>
            <p className="font-[family-name:var(--font-serif)] text-base text-[#514533] max-w-2xl">
              Carefully interspersed between tram stops and taxi corridors: century-old tea
              salons, sherbet apothecaries, and literary cabins that nurtured Nobel laureates.
            </p>
          </div>

          {/* Interactive Filter Segmented Control */}
          <div className="flex items-center gap-1 p-1 bg-[#ece7e4] rounded-lg border border-[#d5c4ac]/50 shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setFilterMode('route')}
              className={`px-3.5 py-1.5 rounded-md font-[family-name:var(--font-sans)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filterMode === 'route'
                  ? 'bg-white text-[#1c1b1a] shadow-sm'
                  : 'text-[#514533] hover:text-[#1c1b1a]'
              }`}
            >
              {shortDossier} Vicinity
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-3.5 py-1.5 rounded-md font-[family-name:var(--font-sans)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-white text-[#1c1b1a] shadow-sm'
                  : 'text-[#514533] hover:text-[#1c1b1a]'
              }`}
            >
              All {eateries.length} Guild Eateries
            </button>
          </div>
        </div>

        {/* Eatery Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayedEateries.map((eatery) => {
            const isSaved = savedDishIds.includes(eatery.id);
            const accentColor =
              eatery.accentTheme === 'blue'
                ? 'text-[#2b6cb0]'
                : eatery.accentTheme === 'yellow'
                  ? 'text-[#7d5700]'
                  : 'text-[#ac3320]';

            const buttonStyle = isSaved
              ? 'bg-[#256a51] text-white border-[#256a51]'
              : eatery.accentTheme === 'blue'
                ? 'bg-[#eef5fc] hover:bg-[#2b6cb0] text-[#2b6cb0] hover:text-white border-[#2b6cb0]/40'
                : eatery.accentTheme === 'yellow'
                  ? 'bg-[#f5b014]/20 hover:bg-[#f5b014] text-[#654600] border-[#f5b014]'
                  : 'bg-[#ac3320]/10 hover:bg-[#ac3320] text-[#ac3320] hover:text-white border-[#ac3320]/40';

            return (
              <article
                key={eatery.id}
                className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between border border-[#d5c4ac]/50"
              >
                <div>
                  {/* Unboxed Metadata Stamp */}
                  <div className="flex items-center justify-between gap-2 mb-3 font-[family-name:var(--font-mono)] text-[11px] tabular-nums">
                    <span className={`uppercase font-bold tracking-wider ${accentColor}`}>
                      {eatery.district}
                    </span>
                    <span className="font-bold text-[#1c1b1a] shrink-0">
                      ₹{eatery.priceForTwo} for two
                    </span>
                  </div>

                  {/* Visual Slot: Photo for primary eateries, Archival Typographic Plate for secondary guild eateries */}
                  {eatery.imageSrc ? (
                    <div className="relative w-full h-48 rounded-xl overflow-hidden mb-4 border border-[#d5c4ac]/40">
                      <ResilientImage
                        src={eatery.imageSrc}
                        alt={eatery.imageAlt || eatery.name}
                        fallbackTitle={eatery.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
                      <span className="absolute bottom-2.5 left-3 font-[family-name:var(--font-mono)] text-[10px] text-white font-semibold tracking-wide">
                        {eatery.proximityLabel}
                      </span>
                    </div>
                  ) : (
                    <div className="relative w-full h-48 rounded-xl overflow-hidden mb-4 border border-[#d5c4ac]/60 bg-gradient-to-br from-[#fdf8f5] via-[#f1ede9] to-[#e6e2de] p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[#837561]">
                        <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-widest">
                          {eatery.specimenQuote}
                        </span>
                        <Landmark className="w-4 h-4 text-[#7d5700]" />
                      </div>
                      <div>
                        <p className="font-[family-name:var(--font-display)] text-2xl italic text-[#1c1b1a] leading-snug">
                          Estd. {eatery.established}
                        </p>
                        <p className="font-[family-name:var(--font-mono)] text-[11px] text-[#514533] mt-1">
                          {eatery.proximityLabel}
                        </p>
                      </div>
                    </div>
                  )}

                  <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#1c1b1a]">
                    {eatery.name}
                  </h3>
                  <p className="font-[family-name:var(--font-serif)] text-sm leading-relaxed text-[#514533] mt-1.5">
                    {eatery.description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-[#d5c4ac]/40 space-y-1.5 font-[family-name:var(--font-sans)] text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#837561]">Signature Pairing</span>
                      <span className="text-[#1c1b1a] font-semibold text-right">
                        {eatery.signaturePairing}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#837561] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Hours
                      </span>
                      <span className="font-[family-name:var(--font-mono)] text-[#514533] tabular-nums">
                        {eatery.hours}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => onToggleSaveDish(eatery.id)}
                    aria-pressed={isSaved}
                    className={`w-full rounded-full border transition-all py-2.5 px-4 font-[family-name:var(--font-sans)] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] ${buttonStyle}`}
                  >
                    {isSaved ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Saved to Journey Folio</span>
                      </>
                    ) : (
                      <>
                        <EateryActionIcon theme={eatery.accentTheme} />
                        <span>Reserve &amp; Save Dish</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
