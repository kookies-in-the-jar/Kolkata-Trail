import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  TramFront,
} from 'lucide-react';
import { type FormEvent, type RefObject, useEffect, useRef, useState } from 'react';
import { TRIAD_VIGNETTES } from '../data/kolkataData';
import { ResilientImage } from './ResilientImage';

interface HeroGazetteProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  onOrchestrate: () => void;
  onSelectVignetteTrail: (trailId: string) => void;
  onOpenVisionModal: () => void;
  isOrchestrating: boolean;
  justUpdated: boolean;
  orchestrationSource?: 'gemini' | 'gazette-engine' | null;
  promptInputRef: RefObject<HTMLInputElement | null>;
}

const PROMPT_SUGGESTIONS = [
  'Dawn ferry across Hooghly to Kumartuli clay studios under ₹450',
  'Misty morning North Kolkata tramlines, old bookshops & kathi rolls',
  'Victoria Memorial marble lawns and Park Street tea salons',
];

export function HeroGazette({
  prompt,
  onPromptChange,
  onOrchestrate,
  onSelectVignetteTrail,
  onOpenVisionModal,
  isOrchestrating,
  justUpdated,
  orchestrationSource,
  promptInputRef,
}: HeroGazetteProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcriptPreview, setTranscriptPreview] = useState(
    'Starting from Park Street at 09:30 AM, tracing colonial heritage and authentic mishti...'
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup error
        }
      }
    };
  }, []);

  const handleVoiceToggle = () => {
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsListening(false);
      return;
    }

    // Attempt native Web Speech API; otherwise provide smooth simulated dictation
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const recognition = new SpeechRec();
        recognition.lang = 'en-IN';
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onresult = (event: any) => {
          const spoken = Array.from(event.results)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((res: any) => res[0]?.transcript ?? '')
            .join(' ')
            .trim();
          if (spoken) {
            setTranscriptPreview(spoken);
            onPromptChange(spoken);
          }
        };

        recognition.onerror = () => {
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        setIsListening(true);
        recognition.start();
        return;
      } catch {
        // fallback below
      }
    }

    // Fallback dictation flow for browsers without SpeechRecognition
    setIsListening(true);
    setTranscriptPreview('Listening for your Calcutta trail preferences...');
    window.setTimeout(() => {
      const sample =
        'A quiet dawn walk through Kumartuli sculptors, Howrah riverfront, and breakfast with ₹400 budget.';
      onPromptChange(sample);
      setTranscriptPreview(sample);
      setIsListening(false);
    }, 1600);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onOrchestrate();
  };

  return (
    <section
      id="top"
      className="relative w-full overflow-hidden bg-gradient-to-b from-white via-[#f7f3ef] to-[#fdf8f5] pb-8"
    >
      {/* Subtle atmospheric dawn sky and amber horizon tint */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,176,20,0.14),_rgba(43,108,176,0.08)_48%,_transparent_75%)] pointer-events-none"
      />

      <div className="max-w-[1440px] mx-auto px-5 md:px-12 pt-7 relative z-10">
        {/* Sub-masthead Metadata Strip (Unboxed typographic separators) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#d5c4ac]/50 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-widest text-[#514533]">
          <span>Architectural Gazette &amp; Field Dispatch</span>
          <div className="flex flex-wrap items-center gap-3 tabular-nums">
            <span className="text-[#2b6cb0] font-bold">Lat 22.5726° N, Long 88.3639° E</span>
            <span aria-hidden="true" className="text-[#d5c4ac]">
              ·
            </span>
            <span className="hidden sm:inline">Hooghly River Dawn · 24°C</span>
            <span aria-hidden="true" className="hidden sm:inline text-[#d5c4ac]">
              ·
            </span>
            <span className="text-[#7d5700] font-bold">Est. 1690</span>
          </div>
        </div>

        {/* Main Broadsheet Headline & Transit State Card */}
        <div className="pt-6 pb-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-8 space-y-2.5">
            <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.14em] text-[#7d5700] font-bold">
              Curated Cultural Concierge · Bengal Presidency Folio
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl lg:text-[56px] leading-[1.12] tracking-[-0.02em] font-bold text-[#1c1b1a] text-balance">
              Calcutta:{' '}
              <span className="italic font-normal text-[#ac3320]">The Living Palimpsest</span>
            </h1>
            <p className="font-[family-name:var(--font-serif)] text-base sm:text-lg leading-relaxed text-[#514533] max-w-2xl">
              Traverse Victorian marble domes, amber-lit morning river ghats, and iconic
              chrome-yellow Ambassador cab routes across Bengal’s intellectual heartland.
            </p>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <div className="bg-white/85 backdrop-blur-md border border-[#d5c4ac]/60 shadow-[0_8px_24px_-6px_rgba(125,87,0,0.12)] rounded-2xl px-4 py-3.5 flex items-center gap-4 w-full sm:w-auto">
              <div className="w-11 h-11 rounded-full bg-[#f5b014]/20 border border-[#f5b014]/40 flex items-center justify-center text-[#7d5700] shrink-0">
                <TramFront className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#837561]">
                  Transit Dispatch
                </span>
                <span className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[#1c1b1a] truncate">
                  Trams &amp; Yellow Taxis Active
                </span>
                <span className="font-[family-name:var(--font-sans)] text-xs font-medium text-[#ac3320] tabular-nums">
                  Route 24 &amp; 36 · 6 min headways
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Photographic Triad Vignette */}
        <div className="pb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TRIAD_VIGNETTES.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectVignetteTrail(card.targetTrailId)}
                className="group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 border border-[#d5c4ac]/50 bg-white text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7d5700]"
              >
                <div className="relative h-48 w-full overflow-hidden">
                  <ResilientImage
                    src={card.image}
                    alt={card.alt}
                    fallbackTitle={card.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                    <div className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#ffdeaa] mb-0.5">
                      {card.kicker}
                    </div>
                    <div className="font-[family-name:var(--font-display)] text-base font-semibold leading-tight">
                      {card.title}
                    </div>
                    <div className="font-[family-name:var(--font-mono)] text-[10px] text-white/80 mt-0.5">
                      {card.meta}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Multimodal Voice & Visual Discovery Bar */}
        <form
          onSubmit={handleSubmit}
          className="relative bg-[#f7f3ef]/95 border border-[#d5c4ac]/70 rounded-2xl p-3 sm:p-4 shadow-[0_12px_32px_-8px_rgba(125,87,0,0.08)]"
        >
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1 flex items-center bg-white rounded-full px-4 py-1.5 border border-[#d5c4ac]/60 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] focus-within:border-[#7d5700]">
              <Sparkles className="w-5 h-5 text-[#f5b014] mr-3 shrink-0" />
              <input
                ref={promptInputRef}
                id="ai-prompt-input"
                type="text"
                value={prompt}
                onChange={(e) => onPromptChange(e.target.value)}
                placeholder="Tell us how you wish to experience the City of Joy today..."
                className="w-full bg-transparent font-[family-name:var(--font-serif)] text-sm sm:text-[15px] text-[#1c1b1a] placeholder:text-[#837561] focus:outline-none py-2"
              />

              <div className="flex items-center gap-2 shrink-0 pl-2">
                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  title={isListening ? 'Stop voice dictation' : 'Speak your itinerary vision'}
                  aria-label={isListening ? 'Stop voice dictation' : 'Speak your itinerary vision'}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7d5700] ${
                    isListening
                      ? 'bg-[#ac3320] text-white ring-4 ring-[#ffdad4]'
                      : 'bg-[#f5b014] hover:bg-[#ffba2c] text-[#271900] border border-[#d99b0e]/40'
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={onOpenVisionModal}
                  title="Match route from landmark photograph"
                  aria-label="Match route from landmark photograph"
                  className="w-10 h-10 rounded-full bg-[#f7f3ef] hover:bg-[#ece7e4] border border-[#d5c4ac]/70 flex items-center justify-center text-[#2b6cb0] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2b6cb0]"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isOrchestrating}
              className="shrink-0 px-6 py-3 rounded-full bg-[#ac3320] hover:bg-[#8b1a0b] disabled:opacity-75 text-white font-[family-name:var(--font-sans)] text-sm font-bold shadow-[0_6px_20px_rgba(172,51,32,0.28)] transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ac3320]"
            >
              {isOrchestrating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Orchestrating</span>
                </>
              ) : justUpdated ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {orchestrationSource === 'gemini' ? 'Gemini Updated' : 'Route Updated'}
                  </span>
                </>
              ) : (
                <>
                  <span>Orchestrate Route</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* Prompt Suggestions & Live Voice State */}
          <div className="mt-3 pt-2.5 border-t border-[#d5c4ac]/40 flex flex-wrap items-center justify-between gap-2">
            {isListening ? (
              <div className="flex items-center gap-3 text-xs text-[#ac3320] font-[family-name:var(--font-mono)]">
                <span className="inline-block w-2 h-2 rounded-full bg-[#ac3320] animate-ping" />
                <span>Listening · “{transcriptPreview}”</span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#837561]">
                  Prompts:
                </span>
                {PROMPT_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => {
                      onPromptChange(suggestion);
                    }}
                    className="text-left font-[family-name:var(--font-sans)] text-xs text-[#514533] hover:text-[#7d5700] bg-white/80 hover:bg-white border border-[#d5c4ac]/50 rounded-lg px-2.5 py-1 transition-colors cursor-pointer"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
