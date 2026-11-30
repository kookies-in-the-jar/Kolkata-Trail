import {
  Bookmark,
  BookmarkCheck,
  CarTaxiFront,
  Footprints,
  Share2,
  Ship,
  TramFront,
} from 'lucide-react';
import { EMBARKATION_OPTIONS, formatMinutesAsClock } from '../data/kolkataData';
import type { RouteStop, RouteTrail, TransportMode } from '../types/gazette';
import { KolkataVectorMap } from './KolkataVectorMap';
import { ResilientImage } from './ResilientImage';

interface ItineraryEngineProps {
  trail: RouteTrail;
  selectedStopId: string | null;
  onSelectStop: (stopId: string) => void;
  isSaved: boolean;
  savedTrailsCount: number;
  onToggleSaveRoute: () => void;
  onOpenExportModal: () => void;
  onOpenSavedDrawer: () => void;
}

function TransportIcon({ mode, className }: { mode: TransportMode; className?: string }) {
  switch (mode) {
    case 'tram':
      return <TramFront className={className} />;
    case 'taxi':
      return <CarTaxiFront className={className} />;
    case 'ferry':
      return <Ship className={className} />;
    default:
      return <Footprints className={className} />;
  }
}

function nodeColorClasses(accent: RouteStop['accentColor']) {
  switch (accent) {
    case 'terracotta':
      return {
        dotBg: 'bg-[#ac3320] text-white',
        timeColor: 'text-[#ac3320]',
        legColor: 'text-[#8b1a0b] bg-[#ffdad4]',
        borderHighlight: 'border-[#ac3320]/40',
      };
    case 'blue':
      return {
        dotBg: 'bg-[#2b6cb0] text-white',
        timeColor: 'text-[#2b6cb0]',
        legColor: 'text-[#1e4e8c] bg-[#e6f0fa]',
        borderHighlight: 'border-[#2b6cb0]/40',
      };
    case 'emerald':
      return {
        dotBg: 'bg-[#256a51] text-white',
        timeColor: 'text-[#256a51]',
        legColor: 'text-[#09563f] bg-[#acf1d1]/60',
        borderHighlight: 'border-[#256a51]/40',
      };
    default:
      return {
        dotBg: 'bg-[#f5b014] text-[#271900]',
        timeColor: 'text-[#7d5700]',
        legColor: 'text-[#5f4100] bg-[#ffdeaa]/70',
        borderHighlight: 'border-[#f5b014]/60',
      };
  }
}

export function ItineraryEngine({
  trail,
  selectedStopId,
  onSelectStop,
  isSaved,
  savedTrailsCount,
  onToggleSaveRoute,
  onOpenExportModal,
  onOpenSavedDrawer,
}: ItineraryEngineProps) {
  const embarkOption =
    EMBARKATION_OPTIONS.find((e) => e.id === trail.embarkationId) ?? EMBARKATION_OPTIONS[0];
  const baseStartMinutes = embarkOption.startMinutes;

  return (
    <section
      id="itinerary-engine"
      className="max-w-[1440px] mx-auto w-full px-5 md:px-12 py-10 md:py-12 scroll-mt-20"
    >
      {/* Dossier Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[#ac3320] font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-widest font-bold">
            <span>{trail.dossierNumber}</span>
            <span aria-hidden="true">·</span>
            <span>{trail.archiveSource}</span>
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-[38px] leading-tight font-semibold text-[#1c1b1a] text-balance">
            {trail.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {savedTrailsCount > 0 && (
            <button
              type="button"
              onClick={onOpenSavedDrawer}
              className="px-4 py-2 rounded-full border border-[#d5c4ac] bg-[#f7f3ef] hover:bg-[#ece7e4] text-[#514533] font-[family-name:var(--font-sans)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer tabular-nums"
            >
              Saved ({savedTrailsCount})
            </button>
          )}
          <button
            type="button"
            onClick={onOpenExportModal}
            className="bg-white border border-[#d5c4ac] rounded-full hover:bg-[#f7f3ef] transition-colors px-4 py-2 text-[#1c1b1a] font-[family-name:var(--font-sans)] text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-[#7d5700]" />
            <span>Export Folio</span>
          </button>
          <button
            type="button"
            onClick={onToggleSaveRoute}
            aria-pressed={isSaved}
            className={`rounded-full border transition-all px-4 py-2 font-[family-name:var(--font-sans)] text-sm font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              isSaved
                ? 'bg-[#256a51] text-white border-[#256a51]'
                : 'bg-[#f5b014] hover:bg-[#ffba2c] text-[#271900] border-[#d99b0e]'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            <span>{isSaved ? 'Route Saved' : 'Save Route'}</span>
          </button>
        </div>
      </div>

      {/* Dual Column: Timeline vs Vector Cartography */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Summary Digest + Timeline + Budget Ledger */}
        <div className="lg:col-span-5 space-y-5">
          {/* Summary Digest Card */}
          <div className="bg-[#f7f3ef] border border-[#d5c4ac]/60 rounded-2xl p-4">
            <div className="grid grid-cols-3 gap-3 text-center tabular-nums">
              <div className="flex flex-col items-center">
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#837561]">
                  Total Span
                </span>
                <span className="font-[family-name:var(--font-display)] text-xl font-bold text-[#7d5700] mt-0.5">
                  {trail.totalHours}
                </span>
                <span className="font-[family-name:var(--font-sans)] text-xs text-[#514533]">
                  {trail.distanceKm}
                </span>
              </div>

              <div className="flex flex-col items-center border-x border-[#d5c4ac]/50 px-2">
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#837561]">
                  Pace Index
                </span>
                <span className="font-[family-name:var(--font-display)] text-xl font-bold text-[#ac3320] mt-0.5">
                  {trail.paceIndex}
                </span>
                <span className="font-[family-name:var(--font-sans)] text-xs text-[#514533]">
                  {trail.paceSubtext}
                </span>
              </div>

              <div className="flex flex-col items-center">
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#837561]">
                  Est. Budget
                </span>
                <span className="font-[family-name:var(--font-mono)] text-xl font-bold text-[#1c1b1a] mt-0.5">
                  ₹{trail.totalBudgetInr}
                </span>
                <span className="font-[family-name:var(--font-sans)] text-xs text-[#514533]">
                  {trail.usdEstimate}
                </span>
              </div>
            </div>
          </div>

          {/* Chronological Timeline */}
          <div className="space-y-4 relative before:absolute before:left-4 before:top-4 before:bottom-4 before:w-0.5 before:bg-gradient-to-b before:from-[#f5b014] before:via-[#ac3320] before:to-[#2b6cb0]">
            {trail.stops.map((stop) => {
              const styles = nodeColorClasses(stop.accentColor);
              const isSelected = selectedStopId === stop.id;
              const formattedTime = formatMinutesAsClock(baseStartMinutes + stop.offsetMinutes);

              return (
                <div key={stop.id} className="relative pl-11">
                  {/* Timeline Node */}
                  <div
                    className={`absolute left-4 top-5 -translate-x-1/2 w-6 h-6 rounded-full flex items-center justify-center ring-4 ring-[#fdf8f5] shadow-sm ${styles.dotBg}`}
                  >
                    <TransportIcon mode={stop.transportMode} className="w-3.5 h-3.5" />
                  </div>

                  {/* Stop Card */}
                  <button
                    type="button"
                    onClick={() => onSelectStop(stop.id)}
                    className={`w-full text-left bg-white rounded-2xl p-4 sm:p-5 transition-all cursor-pointer border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7d5700] ${
                      isSelected
                        ? `${styles.borderHighlight} shadow-md ring-1 ring-[#f5b014]/40`
                        : 'border-[#d5c4ac]/50 shadow-sm hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-wide tabular-nums ${styles.timeColor}`}
                      >
                        {formattedTime} · {stop.roleLabel}
                      </span>
                      <span
                        className={`font-[family-name:var(--font-mono)] text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${styles.legColor}`}
                      >
                        Leg {stop.legNumber}
                      </span>
                    </div>

                    <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#1c1b1a] mt-1.5">
                      {stop.title}
                    </h3>
                    <p className="font-[family-name:var(--font-serif)] text-sm leading-relaxed text-[#514533] mt-1">
                      {stop.description}
                    </p>

                    {/* Optional Dual Micro-Vignettes */}
                    {stop.galleryImages && stop.galleryImages.length > 0 && (
                      <div className="grid grid-cols-2 gap-2.5 mt-3">
                        {stop.galleryImages.map((img) => (
                          <div
                            key={img.caption}
                            className="relative rounded-xl overflow-hidden h-24 border border-[#d5c4ac]/50"
                          >
                            <ResilientImage
                              src={img.src}
                              alt={img.alt}
                              fallbackTitle={img.caption}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                            <span className="absolute bottom-1.5 left-2 font-[family-name:var(--font-mono)] text-[10px] text-white font-medium">
                              {img.caption}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Optional Terminus Banner */}
                    {stop.bannerImage && (
                      <div className="relative rounded-xl overflow-hidden h-28 mt-3 border border-[#d5c4ac]/50">
                        <ResilientImage
                          src={stop.bannerImage.src}
                          alt={stop.bannerImage.alt}
                          fallbackTitle={stop.bannerImage.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute bottom-2 left-3 text-white">
                          <div className="font-[family-name:var(--font-display)] text-xs font-semibold">
                            {stop.bannerImage.title}
                          </div>
                          <div className="font-[family-name:var(--font-mono)] text-[10px] text-[#ffdeaa]">
                            {stop.bannerImage.subtitle}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="mt-3 pt-2.5 border-t border-[#d5c4ac]/30 flex items-center justify-between text-xs">
                      <span className={`flex items-center gap-1.5 font-[family-name:var(--font-sans)] font-semibold ${styles.timeColor}`}>
                        <TransportIcon mode={stop.transportMode} className="w-3.5 h-3.5" />
                        <span>{stop.transportLabel}</span>
                      </span>
                      <span className="font-[family-name:var(--font-mono)] text-[#837561] tabular-nums">
                        {stop.durationLabel}
                      </span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Curated Budget Breakdown */}
          <div className="bg-[#f1ede9] rounded-2xl p-5 border border-[#d5c4ac]/60">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-[family-name:var(--font-display)] text-base font-semibold text-[#1c1b1a]">
                Curated Budget Breakdown
              </h4>
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#7d5700] uppercase font-bold tracking-wider">
                Per Traveler
              </span>
            </div>

            <div className="space-y-2 font-[family-name:var(--font-serif)] text-sm text-[#514533] tabular-nums">
              {trail.budgetItems.map((item) => (
                <div
                  key={item.label}
                  className="flex justify-between items-center py-1.5 border-b border-[#d5c4ac]/40 gap-4"
                >
                  <span>{item.label}</span>
                  <span
                    className={`font-[family-name:var(--font-mono)] font-semibold shrink-0 ${
                      item.highlighted
                        ? 'text-[#7d5700]'
                        : 'text-[#1c1b1a]'
                    }`}
                  >
                    ₹{item.amountInr}
                  </span>
                </div>
              ))}

              <div className="flex justify-between items-center pt-2 font-[family-name:var(--font-display)] text-base text-[#1c1b1a] font-bold">
                <span>Total Estimated Expense</span>
                <span className="text-[#ac3320] font-[family-name:var(--font-mono)] text-lg font-bold">
                  ₹{trail.totalBudgetInr} ({trail.usdEstimate.replace(' USD', '')})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Kolkata Vector Map */}
        <KolkataVectorMap
          stops={trail.stops}
          baseStartMinutes={baseStartMinutes}
          svgRoutePath={trail.svgRoutePath}
          selectedStopId={selectedStopId}
          onSelectStop={onSelectStop}
        />
      </div>
    </section>
  );
}
