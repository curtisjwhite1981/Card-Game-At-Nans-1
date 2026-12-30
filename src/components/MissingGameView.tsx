import React, { useState } from 'react';
import { ArrowLeft, Check, ClipboardCheck } from 'lucide-react';
import { getGameById } from '../game/registry';
import { GameId, SUIT_META } from '../game/types';
import { SuitPip } from './PlayingCard';

interface MissingGameViewProps {
  gameId: GameId;
  savedNote: string;
  onSaveNote: (gameId: GameId, note: string) => void;
  onBackHome: () => void;
}

export const MissingGameView: React.FC<MissingGameViewProps> = ({
  gameId,
  savedNote,
  onSaveNote,
  onBackHome,
}) => {
  const game = getGameById(gameId);
  const [draft, setDraft] = useState(savedNote);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    onSaveNote(gameId, draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] beadboard-surface py-8 sm:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="touch-target inline-flex items-center gap-2 text-sm font-medium text-[#1B3B2B] hover:underline mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to games
        </button>

        <div className="rounded-xl bg-[#FCF8EE] border border-[#3B261B]/18 p-6 sm:p-8 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs sm:text-sm text-[#5D4A3C]">
                Game {String(game.order).padStart(2, '0')} · Collecting family rules · Not yet playable
              </p>
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#241913]">
                {game.name}
              </h1>
            </div>
            <span
              className={SUIT_META[game.accentSuit].isRed ? 'text-[#9F2A22]' : 'text-[#1B3B2B]'}
              aria-hidden="true"
            >
              <SuitPip suit={game.accentSuit} className="w-8 h-8" />
            </span>
          </div>

          <p className="mt-4 text-base leading-relaxed text-[#5D4A3C]">
            This game is part of Nan’s six-game collection, but no house-rule document has been
            supplied yet. Rather than guessing a published variant or showing a fake table, we have
            left the digital engine unbuilt until your family rules are recorded.
          </p>

          <div className="mt-8 pt-6 border-t border-[#3B261B]/12">
            <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
              Rules needed before we build {game.name}
            </h2>
            <ol className="mt-4 space-y-3 list-decimal list-inside text-sm sm:text-base leading-relaxed text-[#3B2D23]">
              {game.rulePrompts.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
          </div>

          <div className="mt-8 pt-6 border-t border-[#3B261B]/12">
            <label htmlFor={`rule-note-${game.id}`} className="block font-display text-lg font-semibold text-[#241913]">
              Family rule notes (saved on this device)
            </label>
            <p className="mt-1 text-sm text-[#5D4A3C]">
              Jot down how your table plays {game.name}. Notes stay stored locally on this device so
              you can review or share them when we build this engine.
            </p>
            <textarea
              id={`rule-note-${game.id}`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={7}
              placeholder={`Write a short summary of your family’s ${game.name} rules here...`}
              className="mt-3 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] p-3.5 text-sm leading-relaxed text-[#241913] placeholder:text-[#7A6655]"
            />

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSave}
                className="touch-target inline-flex items-center gap-2 rounded-lg bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-[#F6EFE2] hover:bg-[#28523D] transition-colors"
              >
                {savedNotice ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    Notes saved
                  </>
                ) : (
                  <>
                    <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                    Save rule notes
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (navigator.clipboard && draft.trim()) {
                    void navigator.clipboard.writeText(`${game.name} — Family Rules\n\n${draft}`);
                  }
                }}
                disabled={!draft.trim()}
                className="touch-target rounded-lg border border-[#3B261B]/25 bg-[#FCF8EE] px-4 py-2.5 text-sm font-medium text-[#241913] hover:bg-[#EFE4CE] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
              >
                Copy notes
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
