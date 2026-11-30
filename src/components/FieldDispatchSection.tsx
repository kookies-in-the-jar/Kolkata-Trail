import { ArrowRight, BookOpenText, Feather } from 'lucide-react';

interface FieldDispatchSectionProps {
  memoriesCount: number;
  onOpenSubmitMemory: () => void;
  onOpenArchiveDrawer: () => void;
}

export function FieldDispatchSection({
  memoriesCount,
  onOpenSubmitMemory,
  onOpenArchiveDrawer,
}: FieldDispatchSectionProps) {
  return (
    <section
      id="field-journal"
      className="max-w-[1440px] mx-auto w-full px-5 md:px-12 py-12 scroll-mt-20"
    >
      <div className="bg-gradient-to-br from-[#ac3320] via-[#8b1a0b] to-[#5a1005] text-white rounded-3xl p-7 sm:p-12 relative overflow-hidden shadow-xl">
        {/* Subtle ambient architectural rosette watermark */}
        <div
          aria-hidden="true"
          className="absolute -right-16 -bottom-16 w-80 h-80 rounded-full bg-[#f5b014]/20 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute top-4 right-6 w-64 h-64 opacity-10 pointer-events-none"
        >
          <svg fill="none" viewBox="0 0 100 100" className="w-full h-full stroke-white">
            <circle cx="50" cy="50" r="45" strokeWidth="1.5" />
            <circle cx="50" cy="50" r="32" strokeWidth="1" strokeDasharray="3 3" />
            <path d="M 20 50 Q 50 15 80 50 Q 50 85 20 50" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="max-w-2xl relative z-10 space-y-4">
          <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.15em] text-[#ffdeaa] font-bold">
            The Kolkata Field Dispatch · {memoriesCount} Archived Notes
          </p>

          <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-4xl leading-snug font-semibold text-white text-balance">
            “Calcutta is not just a city of bricks and monsoon skies, but an infinite library of
            whispered stories.”
          </h2>

          <p className="font-[family-name:var(--font-serif)] text-base leading-relaxed text-[#ffdad4]/90">
            Dispatch your own discovered bookstall, undocumented river ghat, or quiet tea bench
            to our heritage editorial guild for inclusion in next season’s lithographed broadsheet.
          </p>

          <div className="pt-2 flex flex-wrap gap-4 items-center">
            <button
              type="button"
              onClick={onOpenSubmitMemory}
              className="bg-white text-[#8b1a0b] hover:bg-[#ffdeaa] shadow-lg rounded-full transition-colors px-6 py-3 font-[family-name:var(--font-sans)] text-sm font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Feather className="w-4 h-4" />
              <span>Submit a Field Memory</span>
            </button>

            <button
              type="button"
              onClick={onOpenArchiveDrawer}
              className="inline-flex items-center gap-1.5 font-[family-name:var(--font-sans)] text-sm font-medium text-[#ffdeaa] hover:text-white transition-colors underline decoration-[#ffdeaa]/60 underline-offset-4 cursor-pointer"
            >
              <BookOpenText className="w-4 h-4" />
              <span>Browse Field Journal Archive (1924–2024)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
