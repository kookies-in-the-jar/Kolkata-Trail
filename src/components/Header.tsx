import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export type NavSectionId =
  | 'curated-trails'
  | 'itinerary-engine'
  | 'culinary-eateries'
  | 'heritage-map'
  | 'field-journal'
  | 'backend-desk';

interface HeaderProps {
  activeSection: NavSectionId;
  onNavigate: (section: NavSectionId) => void;
  onPlanJourney: () => void;
}

const NAV_ITEMS: Array<{ id: NavSectionId; label: string }> = [
  { id: 'curated-trails', label: 'Curated Trails' },
  { id: 'itinerary-engine', label: 'Itinerary Engine' },
  { id: 'culinary-eateries', label: 'Eateries' },
  { id: 'heritage-map', label: 'Heritage Map' },
  { id: 'field-journal', label: 'Field Journal' },
  { id: 'backend-desk', label: 'Backend Desk' },
];

export function Header({ activeSection, onNavigate, onPlanJourney }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (id: NavSectionId) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#fdf8f5]/90 backdrop-blur-xl border-b border-[#d5c4ac]/50">
      <div className="h-16 md:h-20 max-w-[1440px] mx-auto px-5 md:px-12 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-[family-name:var(--font-display)] text-xl md:text-2xl font-bold tracking-tight text-[#7d5700] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7d5700] rounded"
        >
          Kolkata Trail
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 font-[family-name:var(--font-sans)] text-[14px] font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7d5700] ${
                  isActive
                    ? 'text-[#7d5700] border-[#f5b014] font-semibold'
                    : 'text-[#514533] border-transparent hover:text-[#1c1b1a] hover:border-[#d5c4ac]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPlanJourney}
            className="px-5 py-2.5 rounded-full bg-[#f5b014] hover:bg-[#ffba2c] text-[#271900] font-[family-name:var(--font-sans)] text-sm font-bold shadow-[0_4px_16px_rgba(245,176,20,0.3)] hover:shadow-[0_6px_20px_rgba(245,176,20,0.4)] transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7d5700]"
          >
            Plan Journey
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden w-10 h-10 rounded-full border border-[#d5c4ac] bg-white/80 flex items-center justify-center text-[#1c1b1a] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#d5c4ac]/40 bg-[#fdf8f5] px-5 py-4 flex flex-col gap-2 shadow-lg">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`text-left py-2.5 px-3 rounded-xl font-[family-name:var(--font-sans)] text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#f1ede9] text-[#7d5700] font-semibold'
                    : 'text-[#514533] hover:bg-[#f7f3ef]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
