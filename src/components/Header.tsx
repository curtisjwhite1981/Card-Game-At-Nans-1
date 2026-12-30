import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppRoute =
  | { view: 'home' }
  | { view: 'auction-table' }
  | { view: 'game-rules-missing'; gameId: string }
  | { view: 'rules' }
  | { view: 'house-rules' }
  | { view: 'scores' }
  | { view: 'help' }
  | { view: 'settings' };

interface HeaderProps {
  route: AppRoute;
  hasActiveGame: boolean;
  onNavigate: (next: AppRoute) => void;
  onStartNewGame: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  route,
  hasActiveGame,
  onNavigate,
  onStartNewGame,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems: { label: string; route: AppRoute; active: boolean }[] = [
    { label: 'Home', route: { view: 'home' }, active: route.view === 'home' },
    { label: 'Rules', route: { view: 'rules' }, active: route.view === 'rules' },
    { label: 'House rules', route: { view: 'house-rules' }, active: route.view === 'house-rules' },
    { label: 'Scores', route: { view: 'scores' }, active: route.view === 'scores' },
    { label: 'Help', route: { view: 'help' }, active: route.view === 'help' },
    { label: 'Settings', route: { view: 'settings' }, active: route.view === 'settings' },
  ];

  const handleNav = (target: AppRoute) => {
    setMenuOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FCF8EE]/95 backdrop-blur-sm border-b border-[#3B261B]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Exact display name wordmark */}
        <button
          type="button"
          onClick={() => handleNav({ view: 'home' })}
          className="font-display font-bold text-lg sm:text-xl text-[#1B3B2B] tracking-tight whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity touch-target inline-flex items-center"
        >
          04 Card Game At Nans
        </button>

        {/* Zone 2: Clean single-line text nav links (desktop/landscape iPad) */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#5D4A3C]"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNav(item.route)}
              aria-current={item.active ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 py-2 border-b-2 transition-colors ${
                item.active
                  ? 'border-[#1B3B2B] text-[#1B3B2B] font-semibold'
                  : 'border-transparent hover:text-[#241913] hover:border-[#3B261B]/25'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary action + mobile menu button */}
        <div className="flex items-center gap-2 shrink-0">
          {hasActiveGame && route.view !== 'auction-table' ? (
            <button
              type="button"
              onClick={() => handleNav({ view: 'auction-table' })}
              className="touch-target px-4 py-2 rounded-lg bg-[#1B3B2B] text-[#F6EFE2] text-sm font-semibold whitespace-nowrap shrink-0 hover:bg-[#28523D] transition-colors"
            >
              Resume
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onStartNewGame();
              }}
              className="touch-target hidden sm:inline-flex items-center px-4 py-2 rounded-lg bg-[#1B3B2B] text-[#F6EFE2] text-sm font-semibold whitespace-nowrap shrink-0 hover:bg-[#28523D] transition-colors"
            >
              New game
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="touch-target lg:hidden inline-flex items-center justify-center rounded-lg border border-[#3B261B]/20 text-[#241913] hover:bg-[#EFE4CE]"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile/portrait-iPad menu */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#3B261B]/12 bg-[#FCF8EE] px-4 py-3 space-y-1 shadow-md"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNav(item.route)}
              aria-current={item.active ? 'page' : undefined}
              className={`touch-target w-full text-left px-3 py-2.5 rounded-lg text-base font-medium transition-colors ${
                item.active
                  ? 'bg-[#1B3B2B]/10 text-[#1B3B2B] font-semibold'
                  : 'text-[#241913] hover:bg-[#EFE4CE]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#3B261B]/12 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onStartNewGame();
              }}
              className="touch-target flex-1 rounded-lg bg-[#1B3B2B] text-[#F6EFE2] text-sm font-semibold px-4 py-2.5 hover:bg-[#28523D]"
            >
              New game
            </button>
            {hasActiveGame && (
              <button
                type="button"
                onClick={() => handleNav({ view: 'auction-table' })}
                className="touch-target flex-1 rounded-lg border border-[#1B3B2B] text-[#1B3B2B] text-sm font-semibold px-4 py-2.5 hover:bg-[#1B3B2B]/5"
              >
                Resume
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};
