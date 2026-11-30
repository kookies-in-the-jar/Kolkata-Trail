import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Database,
  Feather,
  Loader2,
  MapPin,
  Plus,
  Route,
  Send,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import {
  AFFINITY_OPTIONS,
  DEPARTURE_OPTIONS,
  EMBARKATION_OPTIONS,
} from '../data/kolkataData';
import {
  createConciergeRequestApi,
  createEateryApi,
  createTrailApi,
} from '../services/gazetteApi';
import type {
  AffinityId,
  BackendHealth,
  ConciergeRequest,
  DepartureId,
  Eatery,
  EmbarkationId,
  RouteTrail,
  TransportMode,
} from '../types/gazette';
import { useGazetteFormValidation } from '../utils/formValidation';

type DeskTab = 'concierge' | 'trail' | 'eatery';

interface BackendDeskSectionProps {
  trails: RouteTrail[];
  conciergeRequests: ConciergeRequest[];
  backendHealth: BackendHealth | null;
  backendOnline: boolean;
  onConciergeCreated: (created: ConciergeRequest) => void;
  onTrailCreated: (created: RouteTrail) => void;
  onEateryCreated: (created: Eatery) => void;
  onSelectTrail: (trailId: string) => void;
}

interface DraftStop {
  title: string;
  transportMode: TransportMode;
  durationLabel: string;
  fareInr: string;
  description: string;
}

const INPUT_BASE =
  'w-full bg-white border border-[#d5c4ac] rounded-xl px-3.5 py-2.5 min-h-[46px] font-[family-name:var(--font-sans)] text-base text-[#1c1b1a] placeholder:text-[#837561] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7d5700] transition-colors';

const LABEL_BASE =
  'font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[#514533] font-bold';

function FieldErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      className="mt-1 flex items-center gap-1.5 font-[family-name:var(--font-sans)] text-xs font-medium text-[#ac3320]"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function BackendDeskSection({
  trails,
  conciergeRequests,
  backendHealth,
  backendOnline,
  onConciergeCreated,
  onTrailCreated,
  onEateryCreated,
  onSelectTrail,
}: BackendDeskSectionProps) {
  const [activeTab, setActiveTab] = useState<DeskTab>('concierge');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // 1. Concierge Dispatch Form state
  const [travelerName, setTravelerName] = useState('');
  const [email, setEmail] = useState('');
  const [departureId, setDepartureId] = useState<DepartureId>('park-street');
  const [embarkationId, setEmbarkationId] = useState<EmbarkationId>('0930');
  const [partySize, setPartySize] = useState('2');
  const [budgetInr, setBudgetInr] = useState('750');
  const [affinities, setAffinities] = useState<AffinityId[]>([
    'colonial-architecture',
    'yellow-taxi',
  ]);
  const [notes, setNotes] = useState('');

  // 2. Curate New Trail Form state
  const [trailTitle, setTrailTitle] = useState('');
  const [trailSubtitle, setTrailSubtitle] = useState('');
  const [trailDossier, setTrailDossier] = useState('');
  const [trailDeparture, setTrailDeparture] = useState<DepartureId>('college-street');
  const [trailEmbarkation, setTrailEmbarkation] = useState<EmbarkationId>('0930');
  const [trailBudget, setTrailBudget] = useState('520');
  const [trailStops, setTrailStops] = useState<DraftStop[]>([
    {
      title: 'Presidency Gate & College Square',
      transportMode: 'walk',
      durationLabel: '35 min walk',
      fareInr: '0',
      description: 'Begin beneath the cast-iron railings and historic bookstalls of Bankim Chatterjee Street.',
    },
    {
      title: 'Bowbazar Heritage Tramway & Tea Cabin',
      transportMode: 'tram',
      durationLabel: '45 min tram leg',
      fareInr: '20',
      description: 'Ride the teak-seated tram past century-old timber verandas and colonial clock towers.',
    },
  ]);

  // 3. Register Eatery Form state
  const [eateryName, setEateryName] = useState('');
  const [eateryDistrict, setEateryDistrict] = useState('');
  const [eateryEstablished, setEateryEstablished] = useState('1924');
  const [eateryPrice, setEateryPrice] = useState('220');
  const [eateryProximity, setEateryProximity] = useState('');
  const [eateryPairing, setEateryPairing] = useState('');
  const [eateryHours, setEateryHours] = useState('08:00 AM – 09:00 PM');
  const [eateryTheme, setEateryTheme] = useState<Eatery['accentTheme']>('terracotta');
  const [eateryTrailId, setEateryTrailId] = useState(trails[0]?.id ?? 'boi-para-ghat');
  const [eateryDescription, setEateryDescription] = useState('');

  const {
    errors,
    handleFieldBlur,
    handleFieldChange,
    validateOnSubmit,
    resetErrors,
    getAriaProps,
  } = useGazetteFormValidation();

  const switchTab = (next: DeskTab) => {
    setActiveTab(next);
    setStatusMessage(null);
    resetErrors();
  };

  const toggleAffinity = (id: AffinityId) => {
    setAffinities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConciergeSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);
    if (!validateOnSubmit(e)) return;

    setSubmitting(true);
    try {
      const created = await createConciergeRequestApi({
        travelerName: travelerName.trim(),
        email: email.trim(),
        departureId,
        embarkationId,
        partySize: Number(partySize) || 2,
        budgetInr: Number(budgetInr) || 750,
        affinities,
        notes: notes.trim(),
      });
      onConciergeCreated(created);
      setStatusMessage({
        type: 'success',
        text: `Dispatch ${created.dossierRef} recorded in the Gazette Backend Ledger for ${created.travelerName}.`,
      });
      setTravelerName('');
      setEmail('');
      setNotes('');
      resetErrors();
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to submit dispatch to backend.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrailSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);
    if (!validateOnSubmit(e)) return;

    setSubmitting(true);
    try {
      const created = await createTrailApi({
        title: trailTitle.trim(),
        subtitle: trailSubtitle.trim() || 'Curated Calcutta Passage',
        dossierNumber: trailDossier.trim() || undefined,
        departureId: trailDeparture,
        embarkationId: trailEmbarkation,
        affinities,
        totalBudgetInr: Number(trailBudget) || 520,
        stops: trailStops.map((s) => ({
          title: s.title.trim(),
          transportMode: s.transportMode,
          durationLabel: s.durationLabel.trim() || '40 min leg',
          fareInr: Number(s.fareInr) || 0,
          description: s.description.trim(),
        })),
      });
      onTrailCreated(created);
      setStatusMessage({
        type: 'success',
        text: `Published "${created.title}" (${created.dossierNumber}) to the live Itinerary Engine.`,
      });
      setTrailTitle('');
      setTrailSubtitle('');
      setTrailDossier('');
      resetErrors();
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to publish new trail.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEaterySubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);
    if (!validateOnSubmit(e)) return;

    setSubmitting(true);
    try {
      const created = await createEateryApi({
        name: eateryName.trim(),
        district: eateryDistrict.trim(),
        established: eateryEstablished.trim() || '1930',
        priceForTwo: Number(eateryPrice) || 220,
        proximityLabel: eateryProximity.trim() || 'Near Heritage Tram Stop',
        signaturePairing: eateryPairing.trim(),
        hours: eateryHours.trim() || '08:00 AM – 09:00 PM',
        accentTheme: eateryTheme,
        trailId: eateryTrailId,
        description: eateryDescription.trim(),
      });
      onEateryCreated(created);
      setStatusMessage({
        type: 'success',
        text: `Registered "${created.name}" into the Epicurean Guild Ledger.`,
      });
      setEateryName('');
      setEateryDistrict('');
      setEateryProximity('');
      setEateryPairing('');
      setEateryDescription('');
      resetErrors();
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to register eatery.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="backend-desk"
      className="max-w-[1440px] mx-auto w-full px-5 md:px-12 py-12 scroll-mt-20"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-widest font-bold text-[#ac3320]">
            <span>Bengal Gazette Editorial &amp; Concierge Backend</span>
            <span aria-hidden="true">·</span>
            <span className={backendOnline ? 'text-[#256a51]' : 'text-[#7d5700]'}>
              {backendOnline ? 'API Ledger Connected' : 'Local Preview Mode'}
            </span>
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-[38px] leading-tight font-semibold text-[#1c1b1a]">
            Gazette Concierge &amp; Curation Desk
          </h2>
          <p className="font-[family-name:var(--font-serif)] text-base text-[#514533] max-w-2xl">
            Commission a custom escorted Calcutta itinerary, publish a new architectural trail
            dossier, or register a heritage eatery directly into the persistent backend archive.
          </p>
        </div>

        {/* Tabbed Form Switcher */}
        <div
          role="tablist"
          aria-label="Backend submission forms"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#f1ede9] rounded-2xl border border-[#d5c4ac]/60 shrink-0 self-start md:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'concierge'}
            onClick={() => switchTab('concierge')}
            className={`px-4 py-2 rounded-xl font-[family-name:var(--font-sans)] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'concierge'
                ? 'bg-[#1c1b1a] text-white shadow-sm'
                : 'text-[#514533] hover:text-[#1c1b1a] hover:bg-white/70'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Concierge Request</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'trail'}
            onClick={() => switchTab('trail')}
            className={`px-4 py-2 rounded-xl font-[family-name:var(--font-sans)] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'trail'
                ? 'bg-[#1c1b1a] text-white shadow-sm'
                : 'text-[#514533] hover:text-[#1c1b1a] hover:bg-white/70'
            }`}
          >
            <Route className="w-3.5 h-3.5" />
            <span>Curate Trail</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'eatery'}
            onClick={() => switchTab('eatery')}
            className={`px-4 py-2 rounded-xl font-[family-name:var(--font-sans)] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'eatery'
                ? 'bg-[#1c1b1a] text-white shadow-sm'
                : 'text-[#514533] hover:text-[#1c1b1a] hover:bg-white/70'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Add Eatery</span>
          </button>
        </div>
      </div>

      {/* Main Dual-Column Gazette Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Cols: Active Backend Form */}
        <div className="lg:col-span-7 bg-[#f7f3ef] border border-[#d5c4ac]/70 rounded-3xl p-6 sm:p-8 shadow-[0_14px_36px_-10px_rgba(125,87,0,0.08)]">
          {/* Polite live status banner */}
          {statusMessage && (
            <div
              role="status"
              aria-live="polite"
              className={`mb-6 rounded-2xl p-4 border flex items-start gap-3 ${
                statusMessage.type === 'success'
                  ? 'bg-[#acf1d1]/35 border-[#256a51]/40 text-[#09563f]'
                  : 'bg-[#ffdad4]/60 border-[#ac3320]/40 text-[#8b1a0b]'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <div className="font-[family-name:var(--font-sans)] text-sm font-medium">
                {statusMessage.text}
              </div>
            </div>
          )}

          {/* TAB 1: CONCIERGE DISPATCH FORM */}
          {activeTab === 'concierge' && (
            <form
              method="POST"
              action="/api/concierge"
              aria-labelledby="concierge-form-heading"
              noValidate
              onSubmit={handleConciergeSubmit}
              className="space-y-5"
            >
              <div className="pb-3 border-b border-[#d5c4ac]/50">
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-widest text-[#7d5700] font-bold">
                  Folio Form I · Private Passage Request
                </span>
                <h3
                  id="concierge-form-heading"
                  className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#1c1b1a] mt-0.5"
                >
                  Commission a Curated Calcutta Walk
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="concierge-name" className={LABEL_BASE}>
                    Traveler Full Name <span aria-hidden="true" className="text-[#ac3320]">*</span>
                  </label>
                  <input
                    id="concierge-name"
                    name="travelerName"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="name"
                    placeholder="e.g., Satyaki Mukherjee"
                    value={travelerName}
                    onChange={(e) => {
                      setTravelerName(e.target.value);
                      handleFieldChange('travelerName', e.currentTarget);
                    }}
                    onBlur={handleFieldBlur}
                    className={`${INPUT_BASE} ${getAriaProps('travelerName', 'concierge-name-err').classNameMarker}`}
                    aria-invalid={getAriaProps('travelerName', 'concierge-name-err')['aria-invalid']}
                    aria-describedby={getAriaProps('travelerName', 'concierge-name-err')['aria-describedby']}
                  />
                  <FieldErrorText id="concierge-name-err" message={errors.travelerName} />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="concierge-email" className={LABEL_BASE}>
                    Electronic Mail <span aria-hidden="true" className="text-[#ac3320]">*</span>
                  </label>
                  <input
                    id="concierge-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="chronicler@calcuttagazette.in"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      handleFieldChange('email', e.currentTarget);
                    }}
                    onBlur={handleFieldBlur}
                    className={`${INPUT_BASE} ${getAriaProps('email', 'concierge-email-err').classNameMarker}`}
                    aria-invalid={getAriaProps('email', 'concierge-email-err')['aria-invalid']}
                    aria-describedby={getAriaProps('email', 'concierge-email-err')['aria-describedby']}
                  />
                  <FieldErrorText id="concierge-email-err" message={errors.email} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="concierge-departure" className={LABEL_BASE}>
                    Departure Haven
                  </label>
                  <select
                    id="concierge-departure"
                    name="departureId"
                    value={departureId}
                    onChange={(e) => setDepartureId(e.target.value as DepartureId)}
                    className={INPUT_BASE}
                  >
                    {DEPARTURE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="concierge-party" className={LABEL_BASE}>
                    Party Size
                  </label>
                  <input
                    id="concierge-party"
                    name="partySize"
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={partySize}
                    onChange={(e) => {
                      setPartySize(e.target.value);
                      handleFieldChange('partySize', e.currentTarget);
                    }}
                    onBlur={handleFieldBlur}
                    className={`${INPUT_BASE} ${getAriaProps('partySize', 'concierge-party-err').classNameMarker}`}
                    aria-invalid={getAriaProps('partySize', 'concierge-party-err')['aria-invalid']}
                    aria-describedby={getAriaProps('partySize', 'concierge-party-err')['aria-describedby']}
                  />
                  <FieldErrorText id="concierge-party-err" message={errors.partySize} />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="concierge-budget" className={LABEL_BASE}>
                    Budget Ceiling (₹ INR)
                  </label>
                  <input
                    id="concierge-budget"
                    name="budgetInr"
                    type="number"
                    min={100}
                    max={50000}
                    step={50}
                    required
                    value={budgetInr}
                    onChange={(e) => {
                      setBudgetInr(e.target.value);
                      handleFieldChange('budgetInr', e.currentTarget);
                    }}
                    onBlur={handleFieldBlur}
                    className={`${INPUT_BASE} ${getAriaProps('budgetInr', 'concierge-budget-err').classNameMarker}`}
                    aria-invalid={getAriaProps('budgetInr', 'concierge-budget-err')['aria-invalid']}
                    aria-describedby={getAriaProps('budgetInr', 'concierge-budget-err')['aria-describedby']}
                  />
                  <FieldErrorText id="concierge-budget-err" message={errors.budgetInr} />
                </div>
              </div>

              {/* 4 exclusive options as native radio controls inside fieldset + legend */}
              <fieldset className="space-y-2">
                <legend className={LABEL_BASE}>Preferred Embarkation Hour</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {EMBARKATION_OPTIONS.map((opt) => {
                    const checked = embarkationId === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-white border-[#7d5700] text-[#1c1b1a] shadow-sm'
                            : 'bg-white/60 border-[#d5c4ac]/70 text-[#514533] hover:bg-white'
                        }`}
                      >
                        <input
                          type="radio"
                          name="embarkationId"
                          value={opt.id}
                          checked={checked}
                          onChange={() => setEmbarkationId(opt.id)}
                          className="accent-[#ac3320] w-4 h-4 shrink-0"
                        />
                        <span className="font-[family-name:var(--font-sans)] text-xs font-medium">
                          {opt.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* Multi-select affinities as checkboxes */}
              <fieldset className="space-y-2">
                <legend className={LABEL_BASE}>Architectural &amp; Cultural Affinities</legend>
                <div className="flex flex-wrap gap-2 pt-1">
                  {AFFINITY_OPTIONS.map((affinity) => {
                    const checked = affinities.includes(affinity.id);
                    return (
                      <label
                        key={affinity.id}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border cursor-pointer transition-all font-[family-name:var(--font-sans)] text-xs font-medium ${
                          checked
                            ? 'bg-[#1c1b1a] text-white border-[#1c1b1a]'
                            : 'bg-white text-[#514533] border-[#d5c4ac] hover:border-[#7d5700]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          name="affinities"
                          value={affinity.id}
                          checked={checked}
                          onChange={() => toggleAffinity(affinity.id)}
                          className="accent-[#f5b014] w-3.5 h-3.5"
                        />
                        <span>{affinity.label}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="concierge-notes" className={LABEL_BASE}>
                  Passage Brief &amp; Special Interests{' '}
                  <span aria-hidden="true" className="text-[#ac3320]">*</span>
                </label>
                <span id="concierge-notes-hint" className="font-[family-name:var(--font-sans)] text-xs text-[#837561]">
                  Mention dietary preferences, mobility needs, or specific ghats and bookshops (at least 12 characters).
                </span>
                <textarea
                  id="concierge-notes"
                  name="notes"
                  rows={3}
                  required
                  minLength={12}
                  placeholder="Looking for an early sunrise ferry across Howrah Bridge followed by rare Bengali print editions in College Street..."
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    handleFieldChange('notes', e.currentTarget);
                  }}
                  onBlur={handleFieldBlur}
                  className={`${INPUT_BASE} font-[family-name:var(--font-serif)] ${
                    getAriaProps('notes', 'concierge-notes-err', 'concierge-notes-hint').classNameMarker
                  }`}
                  aria-invalid={
                    getAriaProps('notes', 'concierge-notes-err', 'concierge-notes-hint')['aria-invalid']
                  }
                  aria-describedby={
                    getAriaProps('notes', 'concierge-notes-err', 'concierge-notes-hint')['aria-describedby']
                  }
                />
                <FieldErrorText id="concierge-notes-err" message={errors.notes} />
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#837561]">
                  Persisted directly to Backend/data/gazette-store.json
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#ac3320] hover:bg-[#8b1a0b] disabled:opacity-70 text-white font-[family-name:var(--font-sans)] text-sm font-bold shadow-[0_6px_20px_rgba(172,51,32,0.28)] transition-all flex items-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Recording Dispatch…</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Concierge Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: CURATE NEW TRAIL DOSSIER FORM */}
          {activeTab === 'trail' && (
            <form
              method="POST"
              action="/api/trails"
              aria-labelledby="trail-form-heading"
              noValidate
              onSubmit={handleTrailSubmit}
              className="space-y-5"
            >
              <div className="pb-3 border-b border-[#d5c4ac]/50">
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-widest text-[#7d5700] font-bold">
                  Folio Form II · Cartographic Dossier Builder
                </span>
                <h3
                  id="trail-form-heading"
                  className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#1c1b1a] mt-0.5"
                >
                  Publish a New Heritage Trail
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label htmlFor="trail-title" className={LABEL_BASE}>
                    Trail Title <span aria-hidden="true" className="text-[#ac3320]">*</span>
                  </label>
                  <input
                    id="trail-title"
                    name="trailTitle"
                    type="text"
                    required
                    minLength={4}
                    placeholder="e.g., Bowbazar Timber Mansions & Armenian Church Circuit"
                    value={trailTitle}
                    onChange={(e) => {
                      setTrailTitle(e.target.value);
                      handleFieldChange('trailTitle', e.currentTarget);
                    }}
                    onBlur={handleFieldBlur}
                    className={`${INPUT_BASE} ${getAriaProps('trailTitle', 'trail-title-err').classNameMarker}`}
                    aria-invalid={getAriaProps('trailTitle', 'trail-title-err')['aria-invalid']}
                    aria-describedby={getAriaProps('trailTitle', 'trail-title-err')['aria-describedby']}
                  />
                  <FieldErrorText id="trail-title-err" message={errors.trailTitle} />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="trail-dossier" className={LABEL_BASE}>
                    Dossier Code
                  </label>
                  <input
                    id="trail-dossier"
                    name="trailDossier"
                    type="text"
                    placeholder="Route Dossier No. 09"
                    value={trailDossier}
                    onChange={(e) => setTrailDossier(e.target.value)}
                    className={INPUT_BASE}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="trail-dep" className={LABEL_BASE}>
                    Departure Haven
                  </label>
                  <select
                    id="trail-dep"
                    name="trailDeparture"
                    value={trailDeparture}
                    onChange={(e) => setTrailDeparture(e.target.value as DepartureId)}
                    className={INPUT_BASE}
                  >
                    {DEPARTURE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.shortName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="trail-emb" className={LABEL_BASE}>
                    Embarkation Hour
                  </label>
                  <select
                    id="trail-emb"
                    name="trailEmbarkation"
                    value={trailEmbarkation}
                    onChange={(e) => setTrailEmbarkation(e.target.value as EmbarkationId)}
                    className={INPUT_BASE}
                  >
                    {EMBARKATION_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.moodLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="trail-budget" className={LABEL_BASE}>
                    Est. Budget (₹)
                  </label>
                  <input
                    id="trail-budget"
                    name="trailBudget"
                    type="number"
                    min={50}
                    max={50000}
                    required
                    value={trailBudget}
                    onChange={(e) => setTrailBudget(e.target.value)}
                    className={INPUT_BASE}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="trail-subtitle" className={LABEL_BASE}>
                  Editorial Subtitle
                </label>
                <input
                  id="trail-subtitle"
                  name="trailSubtitle"
                  type="text"
                  placeholder="Cast-Iron Balconies · Heritage Trams · Tea Cabins"
                  value={trailSubtitle}
                  onChange={(e) => setTrailSubtitle(e.target.value)}
                  className={INPUT_BASE}
                />
              </div>

              {/* Waypoint Builder */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={LABEL_BASE}>Route Stops ({trailStops.length})</span>
                  {trailStops.length < 5 && (
                    <button
                      type="button"
                      onClick={() =>
                        setTrailStops((prev) => [
                          ...prev,
                          {
                            title: '',
                            transportMode: 'walk',
                            durationLabel: '35 min stop',
                            fareInr: '0',
                            description: '',
                          },
                        ])
                      }
                      className="px-3 py-1.5 rounded-full bg-white border border-[#d5c4ac] hover:border-[#7d5700] text-[#7d5700] font-[family-name:var(--font-sans)] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Stop</span>
                    </button>
                  )}
                </div>

                {trailStops.map((stop, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#d5c4ac]/80 rounded-2xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-[family-name:var(--font-mono)] text-[11px] font-bold text-[#ac3320]">
                        LEG {idx + 1}
                      </span>
                      {trailStops.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            setTrailStops((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={`Remove leg ${idx + 1}`}
                          className="text-[#837561] hover:text-[#ac3320] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div className="sm:col-span-2">
                        <label htmlFor={`stop-title-${idx}`} className="sr-only">
                          Leg {idx + 1} Title
                        </label>
                        <input
                          id={`stop-title-${idx}`}
                          name={`stopTitle_${idx}`}
                          type="text"
                          required
                          placeholder="Landmark / Junction title"
                          value={stop.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTrailStops((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, title: val } : item))
                            );
                            handleFieldChange(`stopTitle_${idx}`, e.currentTarget);
                          }}
                          onBlur={handleFieldBlur}
                          className={INPUT_BASE}
                        />
                      </div>

                      <div>
                        <label htmlFor={`stop-mode-${idx}`} className="sr-only">
                          Leg {idx + 1} Transport Mode
                        </label>
                        <select
                          id={`stop-mode-${idx}`}
                          name={`stopMode_${idx}`}
                          value={stop.transportMode}
                          onChange={(e) => {
                            const val = e.target.value as TransportMode;
                            setTrailStops((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, transportMode: val } : item
                              )
                            );
                          }}
                          className={INPUT_BASE}
                        >
                          <option value="walk">Walk</option>
                          <option value="tram">Vintage Tram</option>
                          <option value="taxi">Yellow Taxi</option>
                          <option value="ferry">Hooghly Ferry</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor={`stop-fare-${idx}`} className="sr-only">
                          Leg {idx + 1} Fare INR
                        </label>
                        <input
                          id={`stop-fare-${idx}`}
                          name={`stopFare_${idx}`}
                          type="number"
                          min={0}
                          placeholder="Fare ₹"
                          value={stop.fareInr}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTrailStops((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, fareInr: val } : item))
                            );
                          }}
                          className={INPUT_BASE}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor={`stop-desc-${idx}`} className="sr-only">
                        Leg {idx + 1} Description
                      </label>
                      <input
                        id={`stop-desc-${idx}`}
                        name={`stopDesc_${idx}`}
                        type="text"
                        required
                        placeholder="Architectural or street note for this leg..."
                        value={stop.description}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTrailStops((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, description: val } : item
                            )
                          );
                        }}
                        className={INPUT_BASE}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#f5b014] hover:bg-[#ffba2c] disabled:opacity-70 text-[#271900] font-[family-name:var(--font-sans)] text-sm font-bold shadow-[0_6px_20px_rgba(245,176,20,0.3)] transition-all flex items-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Publishing Dossier…</span>
                    </>
                  ) : (
                    <>
                      <Compass className="w-4 h-4" />
                      <span>Publish Trail to Gazette</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: REGISTER HERITAGE EATERY FORM */}
          {activeTab === 'eatery' && (
            <form
              method="POST"
              action="/api/eateries"
              aria-labelledby="eatery-form-heading"
              noValidate
              onSubmit={handleEaterySubmit}
              className="space-y-5"
            >
              <div className="pb-3 border-b border-[#d5c4ac]/50">
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-widest text-[#7d5700] font-bold">
                  Folio Form III · Gastronomic Guild Registry
                </span>
                <h3
                  id="eatery-form-heading"
                  className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#1c1b1a] mt-0.5"
                >
                  Register a Heritage Eatery
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="eatery-name" className={LABEL_BASE}>
                    Establishment Name <span aria-hidden="true" className="text-[#ac3320]">*</span>
                  </label>
                  <input
                    id="eatery-name"
                    name="eateryName"
                    type="text"
                    required
                    minLength={2}
                    placeholder="e.g., Basanta Cabin"
                    value={eateryName}
                    onChange={(e) => {
                      setEateryName(e.target.value);
                      handleFieldChange('eateryName', e.currentTarget);
                    }}
                    onBlur={handleFieldBlur}
                    className={`${INPUT_BASE} ${getAriaProps('eateryName', 'eatery-name-err').classNameMarker}`}
                    aria-invalid={getAriaProps('eateryName', 'eatery-name-err')['aria-invalid']}
                    aria-describedby={getAriaProps('eateryName', 'eatery-name-err')['aria-describedby']}
                  />
                  <FieldErrorText id="eatery-name-err" message={errors.eateryName} />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="eatery-district" className={LABEL_BASE}>
                    Street / District <span aria-hidden="true" className="text-[#ac3320]">*</span>
                  </label>
                  <input
                    id="eatery-district"
                    name="eateryDistrict"
                    type="text"
                    required
                    minLength={2}
                    placeholder="e.g., College Street"
                    value={eateryDistrict}
                    onChange={(e) => {
                      setEateryDistrict(e.target.value);
                      handleFieldChange('eateryDistrict', e.currentTarget);
                    }}
                    onBlur={handleFieldBlur}
                    className={`${INPUT_BASE} ${getAriaProps('eateryDistrict', 'eatery-district-err').classNameMarker}`}
                    aria-invalid={getAriaProps('eateryDistrict', 'eatery-district-err')['aria-invalid']}
                    aria-describedby={getAriaProps('eateryDistrict', 'eatery-district-err')['aria-describedby']}
                  />
                  <FieldErrorText id="eatery-district-err" message={errors.eateryDistrict} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="eatery-est" className={LABEL_BASE}>
                    Year Established
                  </label>
                  <input
                    id="eatery-est"
                    name="eateryEstablished"
                    type="text"
                    placeholder="1924"
                    value={eateryEstablished}
                    onChange={(e) => setEateryEstablished(e.target.value)}
                    className={INPUT_BASE}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="eatery-price" className={LABEL_BASE}>
                    Price for Two (₹)
                  </label>
                  <input
                    id="eatery-price"
                    name="eateryPrice"
                    type="number"
                    min={40}
                    max={10000}
                    required
                    value={eateryPrice}
                    onChange={(e) => setEateryPrice(e.target.value)}
                    className={INPUT_BASE}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="eatery-hours" className={LABEL_BASE}>
                    Hours
                  </label>
                  <input
                    id="eatery-hours"
                    name="eateryHours"
                    type="text"
                    value={eateryHours}
                    onChange={(e) => setEateryHours(e.target.value)}
                    className={INPUT_BASE}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="eatery-pairing" className={LABEL_BASE}>
                    Signature Pairing <span aria-hidden="true" className="text-[#ac3320]">*</span>
                  </label>
                  <input
                    id="eatery-pairing"
                    name="eateryPairing"
                    type="text"
                    required
                    minLength={3}
                    placeholder="e.g., Fish Fry & Darjeeling Brew"
                    value={eateryPairing}
                    onChange={(e) => {
                      setEateryPairing(e.target.value);
                      handleFieldChange('eateryPairing', e.currentTarget);
                    }}
                    onBlur={handleFieldBlur}
                    className={`${INPUT_BASE} ${getAriaProps('eateryPairing', 'eatery-pairing-err').classNameMarker}`}
                    aria-invalid={getAriaProps('eateryPairing', 'eatery-pairing-err')['aria-invalid']}
                    aria-describedby={getAriaProps('eateryPairing', 'eatery-pairing-err')['aria-describedby']}
                  />
                  <FieldErrorText id="eatery-pairing-err" message={errors.eateryPairing} />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="eatery-trail" className={LABEL_BASE}>
                    Linked Gazette Trail
                  </label>
                  <select
                    id="eatery-trail"
                    name="eateryTrailId"
                    value={eateryTrailId}
                    onChange={(e) => setEateryTrailId(e.target.value)}
                    className={INPUT_BASE}
                  >
                    {trails.map((trail) => (
                      <option key={trail.id} value={trail.id}>
                        {trail.dossierNumber} — {trail.title.slice(0, 34)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="eatery-proximity" className={LABEL_BASE}>
                    Proximity Landmark
                  </label>
                  <input
                    id="eatery-proximity"
                    name="eateryProximity"
                    type="text"
                    placeholder="e.g., 90m West of College Square"
                    value={eateryProximity}
                    onChange={(e) => setEateryProximity(e.target.value)}
                    className={INPUT_BASE}
                  />
                </div>

                <fieldset className="space-y-1.5">
                  <legend className={LABEL_BASE}>Card Accent Stamp</legend>
                  <div className="flex gap-2 pt-1">
                    {(['yellow', 'terracotta', 'blue'] as const).map((theme) => (
                      <label
                        key={theme}
                        className={`flex-1 text-center py-2 px-3 rounded-xl border text-xs font-[family-name:var(--font-sans)] font-semibold capitalize cursor-pointer ${
                          eateryTheme === theme
                            ? 'bg-[#1c1b1a] text-white border-[#1c1b1a]'
                            : 'bg-white text-[#514533] border-[#d5c4ac]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="eateryTheme"
                          value={theme}
                          checked={eateryTheme === theme}
                          onChange={() => setEateryTheme(theme)}
                          className="sr-only"
                        />
                        {theme}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="eatery-desc" className={LABEL_BASE}>
                  Editorial Note <span aria-hidden="true" className="text-[#ac3320]">*</span>
                </label>
                <textarea
                  id="eatery-desc"
                  name="eateryDescription"
                  rows={3}
                  required
                  minLength={10}
                  placeholder="Describe the dining room atmosphere, wood paneling, or culinary heritage..."
                  value={eateryDescription}
                  onChange={(e) => {
                    setEateryDescription(e.target.value);
                    handleFieldChange('eateryDescription', e.currentTarget);
                  }}
                  onBlur={handleFieldBlur}
                  className={`${INPUT_BASE} font-[family-name:var(--font-serif)] ${
                    getAriaProps('eateryDescription', 'eatery-desc-err').classNameMarker
                  }`}
                  aria-invalid={getAriaProps('eateryDescription', 'eatery-desc-err')['aria-invalid']}
                  aria-describedby={getAriaProps('eateryDescription', 'eatery-desc-err')['aria-describedby']}
                />
                <FieldErrorText id="eatery-desc-err" message={errors.eateryDescription} />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-full bg-[#256a51] hover:bg-[#1b523e] disabled:opacity-70 text-white font-[family-name:var(--font-sans)] text-sm font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Archiving Eatery…</span>
                    </>
                  ) : (
                    <>
                      <Utensils className="w-4 h-4" />
                      <span>Register Heritage Eatery</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right 5 Cols: Live Backend Ledger & Telemetry */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Telemetry Card */}
          <div className="bg-white border border-[#d5c4ac]/70 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-[#f5b014]/20 border border-[#f5b014]/40 flex items-center justify-center text-[#7d5700]">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-widest text-[#837561]">
                    Express Ledger Status
                  </p>
                  <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#1c1b1a]">
                    {backendOnline ? 'Backend Store Online' : 'Offline Fallback Active'}
                  </p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase ${
                  backendHealth?.geminiEnabled
                    ? 'bg-[#acf1d1]/60 text-[#09563f]'
                    : 'bg-[#f1ede9] text-[#514533]'
                }`}
              >
                {backendHealth?.geminiEnabled ? 'Gemini AI Active' : 'Gazette Engine'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-[#d5c4ac]/40 text-center tabular-nums">
              <div className="bg-[#f7f3ef] rounded-xl p-3">
                <div className="font-[family-name:var(--font-display)] text-xl font-bold text-[#7d5700]">
                  {backendHealth?.counts.trails ?? trails.length}
                </div>
                <div className="font-[family-name:var(--font-mono)] text-[10px] uppercase text-[#837561]">
                  Trails
                </div>
              </div>
              <div className="bg-[#f7f3ef] rounded-xl p-3">
                <div className="font-[family-name:var(--font-display)] text-xl font-bold text-[#ac3320]">
                  {backendHealth?.counts.eateries ?? 6}
                </div>
                <div className="font-[family-name:var(--font-mono)] text-[10px] uppercase text-[#837561]">
                  Eateries
                </div>
              </div>
              <div className="bg-[#f7f3ef] rounded-xl p-3">
                <div className="font-[family-name:var(--font-display)] text-xl font-bold text-[#2b6cb0]">
                  {conciergeRequests.length}
                </div>
                <div className="font-[family-name:var(--font-mono)] text-[10px] uppercase text-[#837561]">
                  Dispatches
                </div>
              </div>
            </div>
          </div>

          {/* Live Submitted Dispatches Ledger */}
          <div className="bg-[#f1ede9] border border-[#d5c4ac]/70 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#1c1b1a] flex items-center gap-2">
                <Feather className="w-4 h-4 text-[#ac3320]" />
                <span>Recent Backend Dispatches</span>
              </h3>
              <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#7d5700] font-bold">
                Live Store
              </span>
            </div>

            {conciergeRequests.length === 0 ? (
              <div className="bg-white/80 border border-dashed border-[#d5c4ac] rounded-2xl p-5 text-center space-y-2">
                <Sparkles className="w-5 h-5 text-[#f5b014] mx-auto" />
                <p className="font-[family-name:var(--font-serif)] text-sm text-[#514533]">
                  No custom concierge requests queued yet. Submit the folio form to see persisted
                  records appear here in real time.
                </p>
              </div>
            ) : (
              <ul className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {conciergeRequests.map((req) => (
                  <li
                    key={req.id}
                    className="bg-white border border-[#d5c4ac]/60 rounded-2xl p-4 space-y-1.5 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider">
                      <span className="text-[#ac3320] font-bold">{req.dossierRef}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#acf1d1]/60 text-[#09563f] font-semibold">
                        Queued
                      </span>
                    </div>
                    <div className="font-[family-name:var(--font-display)] text-base font-semibold text-[#1c1b1a]">
                      {req.travelerName} · Party of {req.partySize}
                    </div>
                    <p className="font-[family-name:var(--font-serif)] text-xs text-[#514533] line-clamp-2">
                      {req.notes}
                    </p>
                    <div className="pt-1 flex items-center justify-between font-[family-name:var(--font-mono)] text-[10px] text-[#837561]">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#7d5700]" />
                        {req.departureId} · ₹{req.budgetInr}
                      </span>
                      <span>{new Date(req.createdAt).toLocaleDateString()}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {/* Quick-jump to custom published trails if any */}
            {trails.length > 3 && (
              <div className="pt-3 border-t border-[#d5c4ac]/50 space-y-2">
                <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#7d5700] font-bold">
                  Newly Published Trail Dossiers
                </p>
                <div className="flex flex-wrap gap-2">
                  {trails.slice(3).map((customTrail) => (
                    <button
                      key={customTrail.id}
                      type="button"
                      onClick={() => onSelectTrail(customTrail.id)}
                      className="px-3 py-1.5 rounded-full bg-white border border-[#d5c4ac] hover:border-[#7d5700] text-xs font-[family-name:var(--font-sans)] font-semibold text-[#1c1b1a] cursor-pointer"
                    >
                      {customTrail.dossierNumber} →
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
