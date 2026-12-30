import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { BotDifficulty, PlayMode } from '../game/auction120s/types';
import { PWAInstallButton } from './PWAInstallControl';
import { DEFAULT_PLAYER_NAMES, PLAYER_NAME_OPTIONS } from '../game/playerNames';

export interface AppSettings {
  soundEnabled: boolean;
  defaultDifficulty: BotDifficulty;
  defaultMode: PlayMode;
  playerNames: [string, string, string, string];
  teamNames: [string, string];
}

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: false, // Silent by default as required
  defaultDifficulty: 'standard',
  defaultMode: 'solo_vs_bots',
  playerNames: [...DEFAULT_PLAYER_NAMES],
  teamNames: ['Us', 'Them'],
};

interface SettingsViewProps {
  settings: AppSettings;
  storageAvailable: boolean;
  hasActiveGame: boolean;
  onUpdateSettings: (next: AppSettings) => void;
  onClearActiveGame: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  storageAvailable,
  hasActiveGame,
  onUpdateSettings,
  onClearActiveGame,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <main className="min-h-[calc(100vh-4rem)] beadboard-surface py-8 sm:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="pb-6 border-b border-[#3B261B]/15">
          <p className="text-sm text-[#5D4A3C]">Card Game At Nans</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#241913]">
            Settings
          </h1>
        </header>

        {!storageAvailable && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-[#9F2A22]/35 bg-[#FDF4F2] p-4 text-sm text-[#9F2A22]"
          >
            Browser storage is currently blocked or unavailable. You can still play right now, but
            saved games and score notes will not persist after closing this tab.
          </div>
        )}

        <div className="mt-8 space-y-6">
          {/* Play defaults */}
          <section className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
              Table preferences
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">Auction 120s play mode</span>
                <select
                  value={settings.defaultMode}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, defaultMode: e.target.value as PlayMode })
                  }
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value="solo_vs_bots">You + computer partner vs two bots</option>
                  <option value="pass_and_play">Local pass-and-play (4 people, 1 screen)</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">
                  Auction 120s computer player style
                </span>
                <select
                  value={settings.defaultDifficulty}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      defaultDifficulty: e.target.value as BotDifficulty,
                    })
                  }
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value="easy">Easy (relaxed bidding and leads)</option>
                  <option value="standard">Standard (saves partner’s winning hand)</option>
                  <option value="thoughtful">Thoughtful (tighter trump and draw play)</option>
                </select>
              </label>
            </div>

            <section className="pt-3 border-t border-[#3B261B]/10">
              <div className="flex flex-wrap justify-between items-center mb-3 gap-2"><h3 className="font-display font-semibold text-lg">Player names</h3><button type="button" className="touch-target text-sm underline" onClick={()=>onUpdateSettings({...settings, playerNames:[...DEFAULT_PLAYER_NAMES]})}>Restore default names</button></div>
              <p className="text-xs text-[#5D4A3C] mb-3">Names are used at every table. Choose a familiar name or enter your own.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {([0,1,2,3] as const).map(i=>{
                  const name=settings.playerNames[i];
                  const preset=PLAYER_NAME_OPTIONS.some(option=>option===name);
                  const changeName=(value:string)=>{const names=[...settings.playerNames] as AppSettings['playerNames'];names[i]=value;onUpdateSettings({...settings,playerNames:names});};
                  const label=i===0?'Your name':'Player '+(i+1);
                  return <div key={i}>
                    <label className="block"><span className="text-xs font-semibold">{label}</span>
                      <select value={preset?name:'__custom__'} onChange={e=>changeName(e.target.value==='__custom__'?'':e.target.value)} className="touch-target mt-1 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm">
                        {PLAYER_NAME_OPTIONS.map(option=><option key={option} value={option}>{option}</option>)}
                        <option value="__custom__">Custom name…</option>
                      </select>
                    </label>
                    <input type="text" aria-label={label+' (editable)'} maxLength={40} value={name} placeholder="Or enter a custom name" onChange={e=>changeName(e.target.value)} className="touch-target mt-1 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm"/>
                  </div>;
                })}
              </div>
            </section>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {([0, 1] as const).map((t) => (
                <label key={t} className="block">
                  <span className="block text-xs font-semibold text-[#5D4A3C]">
                    Team {t + 1} label
                  </span>
                  <input
                    type="text"
                    value={settings.teamNames[t]}
                    onChange={(e) => {
                      const next: [string, string] = [settings.teamNames[0], settings.teamNames[1]];
                      next[t] = e.target.value;
                      onUpdateSettings({ ...settings, teamNames: next });
                    }}
                    className="touch-target mt-1 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                  />
                </label>
              ))}
            </div>

            <div className="pt-2 border-t border-[#3B261B]/10">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
                }
                className="touch-target w-full sm:w-auto inline-flex items-center gap-3 rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm font-medium text-[#241913] hover:bg-[#EFE4CE]"
              >
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#1B3B2B]" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 text-[#5D4A3C]" aria-hidden="true" />
                )}
                <span>
                  Soft table sound effects: {settings.soundEnabled ? 'On' : 'Off (default)'}
                </span>
              </button>
              <p className="mt-2 text-xs text-[#5D4A3C]">
                No background music is included. On iPad Safari, sounds only play after you tap the
                table.
              </p>
            </div>
          </section>

          {/* Install / Offline */}
          <section className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
              Install on this device
            </h2>
            <p className="text-sm text-[#5D4A3C] leading-relaxed">
              Card Game At Nans installs directly from your browser as a home-screen web app so
              you can play offline after the first load. It is not distributed through the App Store.
            </p>
            <div className="pt-1">
              <PWAInstallButton />
            </div>
          </section>

          {/* Active game reset */}
          {hasActiveGame && (
            <section className="rounded-xl border border-[#9F2A22]/25 bg-[#FDF4F2] p-6">
              <h2 className="font-display text-lg font-semibold text-[#241913]">
                Saved Auction 120s game
              </h2>
              <p className="mt-1 text-sm text-[#5D4A3C]">
                Clearing the active game discards the current deal and scores from this device.
              </p>
              {confirmClear ? (
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClearActiveGame();
                      setConfirmClear(false);
                    }}
                    className="touch-target rounded-lg bg-[#9F2A22] px-4 py-2 text-sm font-semibold text-white"
                  >
                    Yes, clear active game
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="touch-target rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-4 py-2 text-sm font-medium"
                  >
                    Keep my game
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="touch-target mt-4 rounded-lg border border-[#9F2A22]/40 bg-[#FFFDF8] px-4 py-2 text-sm font-semibold text-[#9F2A22] hover:bg-[#FCECE9]"
                >
                  Clear active game
                </button>
              )}
            </section>
          )}
        </div>
      </div>
    </main>
  );
};
