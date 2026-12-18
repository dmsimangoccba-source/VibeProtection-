import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppView } from '../types/course';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onContinueCourse: () => void;
  hasStarted: boolean;
}

const NAV_ITEMS: { view: AppView; label: string }[] = [
  { view: 'home', label: 'Overview' },
  { view: 'map', label: 'World Map' },
  { view: 'labs', label: 'Field Labs' },
  { view: 'standards', label: 'Standards' },
  { view: 'checklist', label: 'Checklist' },
];

export function Header({
  currentView,
  onNavigate,
  onContinueCourse,
  hasStarted,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E2A38] bg-[#0A0E13]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-lg font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0 cursor-pointer hover:text-emerald-300 transition-colors"
        >
          VibeShield Academy
        </button>

        {/* Zone 2: 4 single-line nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              currentView === item.view ||
              (item.view === 'map' && currentView === 'lesson');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 py-1 transition-colors ${
                  active
                    ? 'border-emerald-400 text-slate-100'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (+ mobile menu button only below md) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onContinueCourse();
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#062016] hover:bg-emerald-400 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {hasStarted ? 'Continue Course' : 'Start Course'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#233040] text-slate-200 hover:border-slate-500 md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav */}
      {mobileOpen && (
        <nav
          className="border-t border-[#1E2A38] bg-[#0D131B] px-5 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                currentView === item.view ||
                (item.view === 'map' && currentView === 'lesson');
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNav(item.view)}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium cursor-pointer ${
                    active
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'text-slate-300 hover:bg-[#17202B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onContinueCourse();
              }}
              className="mt-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-center text-sm font-semibold text-[#062016] cursor-pointer"
            >
              {hasStarted ? 'Continue Course' : 'Start Course'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
