import { useCallback, useEffect, useRef, useState } from 'react';
import {
  chooseBestTrumpSuit,
  chooseBotBid,
  chooseBotCardPlay,
  chooseBotDrawDiscards,
  chooseBotKittyDiscards,
} from './game/auction120s/bot';
import {
  applyAuctionAction,
  buildBotObservation,
  createInitialGameState,
  isValidSavedGameState,
} from './game/auction120s/engine';
import {
  AuctionAction,
  AuctionGameState,
  AuctionHouseRules,
  BotDifficulty,
  DEFAULT_HOUSE_RULES,
  PlayMode,
  StockShortagePolicy,
} from './game/auction120s/types';
import { GameId } from './game/types';
import { GAME_REGISTRY } from './game/registry';
import { normalizePlayerNames } from './game/playerNames';
import { playSoftCue } from './game/sound';
import {
  isStorageAvailable,
  safeReadJSON,
  safeRemove,
  safeWriteJSON,
  STORAGE_KEYS,
} from './game/storage';
import { AuctionTableView } from './components/AuctionTableView';
import { AppRoute, Header } from './components/Header';
import { HelpView } from './components/HelpView';
import { HouseRulesView } from './components/HouseRulesView';
import { LobbyView } from './components/LobbyView';
import { FamilyGameView } from './components/FamilyGameView';
import { FeedbackPanel } from './components/FeedbackPanel';
import { FamilyId } from './game/familyEngine';
import { OfflineBanner } from './components/PWAInstallControl';
import { RulesReaderView } from './components/RulesReaderView';
import {
  DigitalGameRecord,
  INITIAL_MANUAL_PAD,
  ManualScorePadState,
  ScorePadView,
} from './components/ScorePadView';
import {
  AppSettings,
  DEFAULT_SETTINGS,
  SettingsView,
} from './components/SettingsView';

export default function App() {
  const storageOk = isStorageAvailable();

  const [savedRules, setSavedRules] = useState<AuctionHouseRules>(() => {
    const res = safeReadJSON<AuctionHouseRules>(STORAGE_KEYS.savedHouseRules, DEFAULT_HOUSE_RULES);
    return { ...DEFAULT_HOUSE_RULES, ...res.value };
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const res = safeReadJSON<AppSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS, ...res.value, playerNames: normalizePlayerNames(res.value?.playerNames) };
  });

  const [activeGame, setActiveGame] = useState<AuctionGameState | null>(() => {
    const res = safeReadJSON<AuctionGameState | null>(
      STORAGE_KEYS.activeAuctionGame,
      null,
      (v): v is AuctionGameState | null => v === null || isValidSavedGameState(v)
    );
    return res.value;
  });

  const [manualPad, setManualPad] = useState<ManualScorePadState>(() => {
    const res = safeReadJSON<ManualScorePadState>(STORAGE_KEYS.manualScorePad, INITIAL_MANUAL_PAD);
    return { ...INITIAL_MANUAL_PAD, ...res.value };
  });

  const [digitalHistory, setDigitalHistory] = useState<DigitalGameRecord[]>(() => {
    const res = safeReadJSON<DigitalGameRecord[]>(
      STORAGE_KEYS.digitalHistory,
      [],
      (v): v is DigitalGameRecord[] => Array.isArray(v)
    );
    return res.value;
  });

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [route, setRoute] = useState<AppRoute>({ view: 'home' });
  const [lastGameId,setLastGameId]=useState<GameId|null>(()=>safeReadJSON<GameId|null>('nans.lastGame.v1',null,(v):v is GameId|null=>v===null||GAME_REGISTRY.some(g=>g.id===v)).value);
  const playerNames=normalizePlayerNames(settings.playerNames);
  const [confirmResetModal, setConfirmResetModal] = useState(false);
  const recordedGameIdsRef = useRef<Set<string>>(new Set());

  // Persist changes safely after every meaningful state change
  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.savedHouseRules, savedRules);
  }, [savedRules]);

  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.settings, settings);
  }, [settings]);

  useEffect(() => {
    if (activeGame) {
      safeWriteJSON(STORAGE_KEYS.activeAuctionGame, activeGame);
    } else {
      safeRemove(STORAGE_KEYS.activeAuctionGame);
    }
  }, [activeGame]);

  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.manualScorePad, manualPad);
  }, [manualPad]);

  useEffect(() => {
    safeWriteJSON(STORAGE_KEYS.digitalHistory, digitalHistory);
  }, [digitalHistory]);

  // Save completed digital games to history exactly once
  useEffect(() => {
    if (
      activeGame &&
      activeGame.phase === 'game_over' &&
      activeGame.winnerTeam !== null &&
      !recordedGameIdsRef.current.has(activeGame.id)
    ) {
      recordedGameIdsRef.current.add(activeGame.id);
      const record: DigitalGameRecord = {
        id: activeGame.id,
        finishedAt: new Date().toISOString(),
        teamNames: activeGame.teamNames,
        finalScores: activeGame.scores,
        winnerTeam: activeGame.winnerTeam,
        dealsPlayed: activeGame.dealHistory.length,
        stockPolicy: activeGame.rules.stockShortagePolicy,
        rulesSummary: `Stock: ${activeGame.rules.stockShortagePolicy.replace(/_/g, ' ')} · Kitty: ${activeGame.rules.kittySize} · Plain aces: ${activeGame.rules.plainAcesHigh ? 'high' : 'low'} · 30 for 60: ${activeGame.rules.thirtyForSixty ? 'on' : 'off'}`,
        deals: activeGame.dealHistory,
      };
      setDigitalHistory((prev) =>
        prev.some((r) => r.id === record.id) ? prev : [...prev, record]
      );
      playSoftCue(settings.soundEnabled, 'dealEnd');
    }
  }, [activeGame, settings.soundEnabled]);

  const dispatchGameAction = useCallback(
    (action: AuctionAction): { ok: boolean; error?: string } => {
      if (!activeGame) return { ok: false, error: 'No active game.' };
      const result = applyAuctionAction(activeGame, action);
      if (!result.ok) {
        return { ok: false, error: result.error };
      }
      setActiveGame(result.state);
      if (action.type === 'PLAY_CARD') {
        playSoftCue(settings.soundEnabled, 'card');
      } else if (action.type === 'BID' || action.type === 'SELECT_TRUMP') {
        playSoftCue(settings.soundEnabled, 'bid');
      } else if (action.type === 'COLLECT_HAND' && result.state.phase === 'playing') {
        playSoftCue(settings.soundEnabled, 'handWin');
      }
      return { ok: true };
    },
    [activeGame, settings.soundEnabled]
  );

  // Automatic bot turn runner in solo_vs_bots mode
  useEffect(() => {
    if (!activeGame || route.view !== 'auction-table') return;
    if (activeGame.mode !== 'solo_vs_bots') return;

    const { phase, turnSeat } = activeGame;
    const isBotTurn =
      (phase === 'bidding' ||
        phase === 'trump_selection' ||
        phase === 'kitty_selection' ||
        phase === 'discard_draw' ||
        phase === 'playing') &&
      turnSeat !== 0;

    if (!isBotTurn && phase !== 'hand_collection') return;

    const delay =
      phase === 'hand_collection'
        ? 1100
        : phase === 'playing'
          ? 650
          : 550;

    const timer = window.setTimeout(() => {
      if (phase === 'hand_collection') {
        dispatchGameAction({ type: 'COLLECT_HAND' });
        return;
      }

      const obs = buildBotObservation(activeGame, turnSeat);
      if (phase === 'bidding') {
        dispatchGameAction({ type: 'BID', seat: turnSeat, call: chooseBotBid(obs) });
      } else if (phase === 'trump_selection') {
        dispatchGameAction({
          type: 'SELECT_TRUMP',
          seat: turnSeat,
          suit: chooseBestTrumpSuit(obs),
        });
      } else if (phase === 'kitty_selection') {
        dispatchGameAction({
          type: 'DISCARD_KITTY',
          seat: turnSeat,
          cardIds: chooseBotKittyDiscards(obs),
        });
      } else if (phase === 'discard_draw') {
        dispatchGameAction({
          type: 'DISCARD_DRAW',
          seat: turnSeat,
          cardIds: chooseBotDrawDiscards(obs),
        });
      } else if (phase === 'playing') {
        dispatchGameAction({
          type: 'PLAY_CARD',
          seat: turnSeat,
          cardId: chooseBotCardPlay(obs),
        });
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [activeGame, route.view, dispatchGameAction]);

  const openFreshSetup = useCallback(() => {
    const setupState = createInitialGameState({
      rules: savedRules,
      mode: settings.defaultMode,
      difficulty: settings.defaultDifficulty,
      playerNames: normalizePlayerNames(settings.playerNames),
      teamNames: settings.teamNames,
    });
    setActiveGame(setupState);
    setRoute({ view: 'auction-table' });
  }, [savedRules, settings]);

  const handleStartNewGame = useCallback(
    (opts: {
      stockPolicy: StockShortagePolicy;
      mode: PlayMode;
      difficulty: BotDifficulty;
    }) => {
      const updatedRules: AuctionHouseRules = {
        ...savedRules,
        stockShortagePolicy: opts.stockPolicy,
      };
      setSavedRules(updatedRules);
      const fresh = createInitialGameState({
        rules: updatedRules,
        mode: opts.mode,
        difficulty: opts.difficulty,
        playerNames: normalizePlayerNames(settings.playerNames),
        teamNames: settings.teamNames,
      });
      const started = applyAuctionAction(fresh, { type: 'START_DEAL' });
      if (started.ok) {
        setActiveGame(started.state);
        setRoute({ view: 'auction-table' });
      }
    },
    [savedRules, settings]
  );

  const handleOpenGame = useCallback(
    (gameId: GameId) => {
      if (gameId === 'auction-120s') {
        if (activeGame) {
          setRoute({ view: 'auction-table' });
        } else {
          openFreshSetup();
        }
      } else {
        setRoute({ view: 'game-rules-missing', gameId });
      }
    },
    [activeGame, openFreshSetup]
  );

  useEffect(() => { setFeedbackOpen(false); }, [route]);
  useEffect(()=>{const updated=normalizePlayerNames(settings.playerNames);setActiveGame(old=>old&&old.playerNames.join('|')!==updated.join('|')?{...old,playerNames:updated}:old);},[settings.playerNames]);
  const currentGameId = route.view === 'auction-table' ? 'auction-120s' : route.view === 'game-rules-missing' ? route.gameId as GameId : null;
  useEffect(()=>{if(currentGameId){setLastGameId(currentGameId);safeWriteJSON('nans.lastGame.v1',currentGameId);}},[currentGameId]);
  const hasLiveGame = Boolean(
    activeGame && activeGame.phase !== 'setup' && activeGame.phase !== 'game_over'
  );

  const requestNewGame = useCallback(() => {
    if (hasLiveGame) {
      setConfirmResetModal(true);
    } else {
      openFreshSetup();
    }
  }, [hasLiveGame, openFreshSetup]);

  return (
    <div className={'min-h-screen flex flex-col bg-[#F6EFE2] text-[#241913] '+(route.view==='game-rules-missing'&&!feedbackOpen?'family-screen':'')}>
      <Header
        route={route}
        lastGameId={lastGameId}
        onNavigate={setRoute}
        onReturnGame={()=>lastGameId&&handleOpenGame(lastGameId)}
      />

      {currentGameId==='auction-120s' && <div className="max-w-7xl w-full mx-auto px-4 pt-3 flex flex-wrap justify-end gap-2">{currentGameId==='auction-120s'&&<><button type="button" onClick={()=>setRoute({view:'rules'})} className="touch-target px-4 py-2 rounded-lg border border-[#1B3B2B]/30 bg-[#FCF8EE] font-semibold text-sm text-[#1B3B2B]">120s rules</button><button type="button" onClick={()=>setRoute({view:'house-rules'})} className="touch-target px-4 py-2 rounded-lg border border-[#1B3B2B]/30 bg-[#FCF8EE] font-semibold text-sm text-[#1B3B2B]">120s house rules</button><button type="button" onClick={()=>setRoute({view:'settings'})} className="touch-target px-4 py-2 rounded-lg border border-[#1B3B2B]/30 bg-[#FCF8EE] font-semibold text-sm text-[#1B3B2B]">Player names</button></>}<button type="button" onClick={()=>setFeedbackOpen(v=>!v)} className="touch-target px-4 py-2 rounded-lg border border-[#1B3B2B]/30 bg-[#FCF8EE] font-semibold text-sm text-[#1B3B2B]" aria-expanded={feedbackOpen}>{feedbackOpen?'Close feedback':'Leave game feedback'}</button></div>}
      {currentGameId && feedbackOpen && <FeedbackPanel key={currentGameId} gameId={currentGameId} onClose={()=>setFeedbackOpen(false)}/>}
      {confirmResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-new-game-title"
        >
          <div className="w-full max-w-md rounded-xl bg-[#FCF8EE] border border-[#3B261B]/25 p-6 shadow-xl text-[#241913]">
            <h2 id="confirm-new-game-title" className="font-display text-2xl font-semibold">
              Start a new game?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5D4A3C]">
              You have an Auction 120s match in progress (Deal {activeGame?.dealNumber}). Starting
              a new game will clear this saved deal and its scores.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmResetModal(false);
                  openFreshSetup();
                }}
                className="touch-target flex-1 rounded-lg bg-[#9F2A22] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#86221B]"
              >
                Clear &amp; start new
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetModal(false)}
                className="touch-target flex-1 rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm font-medium text-[#241913] hover:bg-[#EFE4CE]"
              >
                Keep playing
              </button>
            </div>
          </div>
        </div>
      )}

      {route.view === 'home' && (
        <LobbyView
          activeGame={activeGame}
          onOpenGame={handleOpenGame}
          onResumeAuction={() => setRoute({ view: 'auction-table' })}
          onOpenNewAuction={requestNewGame}
          onOpenScorePad={() => setRoute({ view: 'scores' })}
        />
      )}

      {route.view === 'auction-table' && activeGame && (
        <AuctionTableView
          game={activeGame}
          savedRules={savedRules}
          onDispatch={dispatchGameAction}
          onStartNewGame={handleStartNewGame}
          onBackHome={() => setRoute({ view: 'home' })}
          onOpenHouseRules={() => setRoute({ view: 'house-rules' })}
          onRequestReset={openFreshSetup}
        />
      )}

      {route.view === 'game-rules-missing' && (
        <FamilyGameView key={route.gameId} gameId={route.gameId as FamilyId} playerNames={playerNames} onOpenSettings={()=>setRoute({view:'settings'})} feedbackOpen={feedbackOpen} onToggleFeedback={()=>setFeedbackOpen(v=>!v)}
          onBackHome={() => setRoute({ view: 'home' })} />
      )}

      {route.view === 'rules' && <><div className="max-w-4xl w-full mx-auto px-4 pt-3"><button className="touch-target text-[#1B3B2B] font-semibold underline" onClick={()=>handleOpenGame('auction-120s')}>← Return to Auction 120s</button></div><RulesReaderView /></>}

      {route.view === 'house-rules' && (
        <><div className="max-w-4xl w-full mx-auto px-4 pt-3"><button className="touch-target text-[#1B3B2B] font-semibold underline" onClick={()=>handleOpenGame('auction-120s')}>← Return to Auction 120s</button></div><HouseRulesView
          rules={savedRules}
          hasActiveGame={hasLiveGame}
          onChangeRules={setSavedRules}
          onResetDefaults={() => setSavedRules({ ...DEFAULT_HOUSE_RULES })}
        /></>
      )}

      {route.view === 'scores' && (
        <ScorePadView
          pad={manualPad}
          digitalHistory={digitalHistory}
          onUpdatePad={setManualPad}
          onClearDigitalHistory={() => setDigitalHistory([])}
        />
      )}

      {route.view === 'help' && <HelpView />}

      {route.view === 'settings' && (
        <SettingsView
          settings={settings}
          storageAvailable={storageOk}
          hasActiveGame={hasLiveGame}
          onUpdateSettings={setSettings}
          onClearActiveGame={() => setActiveGame(null)}
        />
      )}

      <OfflineBanner />
    </div>
  );
}
