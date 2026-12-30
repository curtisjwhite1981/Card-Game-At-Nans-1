import React from 'react';
import { ArrowRight, BookOpen, Calculator, Play } from 'lucide-react';
import { GAME_REGISTRY } from '../game/registry';
import { GameId, SUIT_META } from '../game/types';
import { AuctionGameState } from '../game/auction120s/types';
import { AppEmblem } from './AppEmblem';
import { SuitPip } from './PlayingCard';
import { PWAInstallButton } from './PWAInstallControl';

const KITCHEN_BACKDROP = '/src/assets/images/nans_kitchen_backdrop_1798601101052.jpg';

interface LobbyViewProps {
  activeGame: AuctionGameState | null;
  onOpenGame: (gameId: GameId) => void;
  onResumeAuction: () => void;
  onOpenNewAuction: () => void;
  onOpenScorePad: () => void;
  onOpenRules: () => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  activeGame,
  onOpenGame,
  onResumeAuction,
  onOpenNewAuction,
  onOpenScorePad,
  onOpenRules,
}) => {
  const canResume = activeGame && activeGame.phase !== 'setup';

  return (
    <main className="min-h-[calc(100vh-4rem)] beadboard-surface">
      {/* Hero section framed around Nan's Newfoundland kitchen artwork */}
      <section className="relative overflow-hidden bg-[#241711] text-[#FCF8EE]">
        <img
          src={KITCHEN_BACKDROP}
          alt="Nan's Newfoundland kitchen at coastal dusk with a honey-coloured wooden table, enamel wood stove, floral teacup, lace curtains, and warm pendant light."
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#1A110C]/92 via-[#1A110C]/72 to-[#1A110C]/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-2 gingham-border opacity-80"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">
            <div className="max-w-2xl">
              <div className="flex items-center gap-4 mb-5">
                <AppEmblem className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl shadow-lg shrink-0" />
                <div className="text-sm text-[#E9DCC3] leading-snug">
                  <p className="font-semibold tracking-wide text-[#F6EFE2]">
                    04 Card Game At Nans
                  </p>
                  <p className="text-[#D8C7A8]">
                    Family card-game collection · Offline kitchen table
                  </p>
                </div>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.08] text-balance text-[#FCF8EE]">
                Pull up a chair
              </h1>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#EFE4CE] max-w-xl">
                Six family games around a warm Newfoundland kitchen table. Auction 120s is ready to
                play offline with computer partners or pass-and-play, alongside the real-card score
                pad and house-rule notebooks for the other five games.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {canResume ? (
                  <button
                    type="button"
                    onClick={onResumeAuction}
                    className="touch-target inline-flex items-center gap-2 rounded-lg bg-[#C8862B] px-5 py-3 text-sm sm:text-base font-semibold text-[#1D140E] hover:bg-[#D9973B] transition-colors shadow-md whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    Resume Auction 120s
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenNewAuction}
                    className="touch-target inline-flex items-center gap-2 rounded-lg bg-[#C8862B] px-5 py-3 text-sm sm:text-base font-semibold text-[#1D140E] hover:bg-[#D9973B] transition-colors shadow-md whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    Play Auction 120s
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenScorePad}
                  className="touch-target inline-flex items-center gap-2 rounded-lg border border-[#F6EFE2]/40 bg-[#241711]/55 px-5 py-3 text-sm sm:text-base font-medium text-[#FCF8EE] hover:bg-[#241711]/80 transition-colors whitespace-nowrap"
                >
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                  Manual score pad
                </button>

                <PWAInstallButton />
              </div>

              {canResume && (
                <p className="mt-4 text-sm text-[#E9DCC3] tabular-nums">
                  Saved game: Deal {activeGame.dealNumber} · {activeGame.teamNames[0]}{' '}
                  {activeGame.scores[0]} — {activeGame.teamNames[1]} {activeGame.scores[1]}
                </p>
              )}
            </div>

            {/* Quiet visual card order callout explaining the app emblem */}
            <div className="bg-[#1B3B2B]/88 border border-[#D8B67A]/35 rounded-xl p-5 sm:p-6 max-w-sm shadow-lg">
              <p className="font-display text-lg font-semibold text-[#FCF8EE]">
                Five highest in Spades
              </p>
              <p className="mt-1.5 text-sm text-[#DFD3BA] leading-relaxed">
                The emblem shows the top five cards when spades are trump, strongest first:
              </p>
              <div className="mt-4 flex items-center justify-between gap-2 font-mono-tabular text-sm font-semibold">
                {[
                  { label: '5', suit: 'spades' as const, red: false },
                  { label: 'J', suit: 'spades' as const, red: false },
                  { label: 'A', suit: 'hearts' as const, red: true },
                  { label: 'A', suit: 'spades' as const, red: false },
                  { label: 'K', suit: 'spades' as const, red: false },
                ].map((c, idx) => (
                  <div
                    key={`${c.label}-${c.suit}`}
                    className={`flex-1 rounded-md py-2.5 flex flex-col items-center justify-center bg-[#FCF8EE] border ${
                      c.red
                        ? 'text-[#9F2A22] border-[#9F2A22]'
                        : 'text-[#1E1916] border-[#C9BC9E]'
                    }`}
                    title={idx === 2 ? 'Ace of Hearts is always trump' : undefined}
                  >
                    <span className="leading-none font-display font-bold">{c.label}</span>
                    <SuitPip suit={c.suit} className="w-3.5 h-3.5 mt-1" />
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-[#DFD3BA]">
                The third card is always the red Ace of Hearts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* All Six Family Games in exact order */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#3B261B]/15">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#241913]">
              Games at the table
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#5D4A3C]">
              Select a game below. Auction 120s is ready to play; the other five collect our family
              rules before their engines are built.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenRules}
            className="touch-target inline-flex items-center gap-2 text-sm font-semibold text-[#1B3B2B] hover:underline whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            Read Auction 120s rules
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GAME_REGISTRY.map((game) => {
            const isPlayable = game.status === 'playable';
            const suitMeta = SUIT_META[game.accentSuit];
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onOpenGame(game.id)}
                className={`group text-left rounded-xl p-6 border transition-all flex flex-col justify-between min-h-[210px] ${
                  isPlayable
                    ? 'bg-[#FCF8EE] border-[#1B3B2B]/40 shadow-sm hover:border-[#1B3B2B] hover:shadow-md'
                    : 'bg-[#FBF6EB] border-[#3B261B]/16 hover:border-[#3B261B]/35 hover:bg-[#FCF8EE]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-[#5D4A3C]">
                      <span className="font-mono-tabular font-medium">
                        {String(game.order).padStart(2, '0')}.
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={isPlayable ? 'text-[#1B3B2B] font-semibold' : 'text-[#5D4A3C]'}>
                        {isPlayable ? 'Playable now' : 'Gathering rules'}
                      </span>
                    </div>
                    <span
                      className={suitMeta.isRed ? 'text-[#9F2A22]' : 'text-[#1B3B2B]'}
                      aria-hidden="true"
                    >
                      <SuitPip suit={game.accentSuit} className="w-5 h-5" />
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-semibold text-[#241913] group-hover:text-[#1B3B2B] transition-colors">
                    {game.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5D4A3C]">
                    {game.shortDescription}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#3B261B]/10 flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <span className="text-[#5D4A3C]">
                    {game.deckSizeLabel}
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    {game.playersLabel}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap ${
                      isPlayable ? 'text-[#1B3B2B]' : 'text-[#3B261B]'
                    }`}
                  >
                    {isPlayable ? (canResume ? 'Open table' : 'Set up') : 'Add rules'}
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean footer note */}
        <footer className="mt-14 pt-6 border-t border-[#3B261B]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#5D4A3C]">
          <p>
            04 Card Game At Nans · No accounts, ads, tracking, or wagering. Progress saves locally on
            this device.
          </p>
          <p>Quiet by default · Works offline after first load</p>
        </footer>
      </section>
    </main>
  );
};
