import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  History,
  Info,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  canDealerSayMine,
} from '../game/auction120s/engine';
import {
  sortHandForDisplay,
} from '../game/auction120s/cards';
import {
  getAllowedDiscardCount,
  getLegalBidAmounts,
  getLegalPlays,
} from '../game/auction120s/rules';
import {
  AuctionAction,
  AuctionGameState,
  AuctionHouseRules,
  BotDifficulty,
  PlayMode,
  SEAT_LABELS,
  SeatIndex,
  STOCK_POLICY_OPTIONS,
  StockShortagePolicy,
  teamOfSeat,
} from '../game/auction120s/types';
import { cardLabel, Suit, SUIT_META } from '../game/types';
import { CardBack, PlayingCardView, SuitPip } from './PlayingCard';
import { HandOrderControls, useHandOrganizer } from './HandOrganizer';

const TABLE_WOOD = '/src/assets/images/nans_table_wood_1798601100446.jpg';

interface AuctionTableViewProps {
  game: AuctionGameState;
  savedRules: AuctionHouseRules;
  onDispatch: (action: AuctionAction) => { ok: boolean; error?: string };
  onStartNewGame: (opts: {
    stockPolicy: StockShortagePolicy;
    mode: PlayMode;
    difficulty: BotDifficulty;
  }) => void;
  onBackHome: () => void;
  onOpenHouseRules: () => void;
  onRequestReset: () => void;
}

export const AuctionTableView: React.FC<AuctionTableViewProps> = ({
  game,
  savedRules,
  onDispatch,
  onStartNewGame,
  onBackHome,
  onOpenHouseRules,
  onRequestReset,
}) => {
  const [selectedCardIds, setSelectedCardIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showLastHand, setShowLastHand] = useState(false);
  const [showActiveRules, setShowActiveRules] = useState(false);
  const [confirmNewGame, setConfirmNewGame] = useState(false);

  // Setup state (before deal starts)
  const [setupStockPolicy, setSetupStockPolicy] = useState<StockShortagePolicy>(
    savedRules.stockShortagePolicy
  );
  const [setupMode, setSetupMode] = useState<PlayMode>(game.mode);
  const [setupDifficulty, setSetupDifficulty] = useState<BotDifficulty>(game.difficulty);

  // Reset selected cards whenever phase or turn changes
  useEffect(() => {
    setSelectedCardIds([]);
  }, [game.phase, game.turnSeat, game.dealNumber]);

  const clearFeedbackSoon = (msg: string) => {
    setFeedback(msg);
  };

  // Determine whose hand is visible at the bottom of the screen
  const viewerSeat: SeatIndex =
    game.mode === 'solo_vs_bots' ? 0 : game.turnSeat;

  const isHumanTurn =
    game.mode === 'pass_and_play'
      ? game.phase !== 'setup' && game.phase !== 'deal_scoring' && game.phase !== 'game_over'
      : game.turnSeat === 0;

  // Map table visual positions relative to viewerSeat
  const relativeSeats = useMemo(() => {
    const south = viewerSeat;
    const west = ((viewerSeat + 1) % 4) as SeatIndex;
    const north = ((viewerSeat + 2) % 4) as SeatIndex;
    const east = ((viewerSeat + 3) % 4) as SeatIndex;
    return { south, west, north, east };
  }, [viewerSeat]);

  const organizer = useHandOrganizer(game.hands[viewerSeat], 'auction-120s-'+viewerSeat, 'trump',
    cards => sortHandForDisplay(cards, game.trump, game.rules.plainAcesHigh));
  const sortedViewerHand = organizer.ordered;

  const legalPlayInfo = useMemo(() => {
    if (game.phase !== 'playing' || !game.trump) return null;
    return getLegalPlays(
      game.hands[viewerSeat],
      game.currentHandPlays,
      game.trump,
      game.rules,
      game.bidAmount,
      game.handNumber
    );
  }, [
    game.phase,
    game.trump,
    game.hands,
    viewerSeat,
    game.currentHandPlays,
    game.rules,
    game.bidAmount,
    game.handNumber,
  ]);

  // Setup Screen (explicitly requires stock shortage policy before dealing!)
  if (game.phase === 'setup') {
    const readyToDeal = setupStockPolicy !== 'unselected';
    return (
      <main className="min-h-[calc(100vh-4rem)] beadboard-surface py-8 sm:py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="touch-target inline-flex items-center gap-2 text-sm font-medium text-[#1B3B2B] hover:underline mb-5"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to games
          </button>

          <div className="rounded-xl bg-[#FCF8EE] border border-[#3B261B]/20 p-6 sm:p-8 shadow-sm space-y-7">
            <div>
              <p className="text-xs sm:text-sm text-[#5D4A3C]">
                Auction 120s · 40-card deck · Target {savedRules.targetScore}
              </p>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#241913]">
                Set up the table
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[#5D4A3C] leading-relaxed">
                Before dealing, confirm how replacement cards should work if the 16-card stock runs
                short. Once the deal begins, house rules stay locked for this match.
              </p>
            </div>

            {/* Mandatory Stock Shortage Policy */}
            <fieldset className="rounded-xl border border-[#9F2A22]/30 bg-[#FDF4F2] p-5">
              <legend className="px-2 font-display text-lg font-semibold text-[#241913]">
                Required: Replacement-stock rule
              </legend>
              <p className="text-xs sm:text-sm text-[#5D4A3C] leading-relaxed">
                40 cards − 20 dealt − {savedRules.kittySize} kitty ={' '}
                <strong className="font-mono-tabular">
                  {40 - 20 - savedRules.kittySize}
                </strong>{' '}
                stock cards. Four players discarding 5 could ask for 20.
              </p>
              <div className="mt-4 space-y-2.5">
                {STOCK_POLICY_OPTIONS.map((opt) => {
                  const chosen = setupStockPolicy === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-3 rounded-lg border p-3.5 cursor-pointer transition-colors ${
                        chosen
                          ? 'bg-[#FFFDF8] border-[#1B3B2B] ring-1 ring-[#1B3B2B]'
                          : 'bg-[#FFFDF8]/75 border-[#3B261B]/18 hover:bg-[#FFFDF8]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="setup-stock-policy"
                        checked={chosen}
                        onChange={() => setSetupStockPolicy(opt.id)}
                        className="mt-1 w-4 h-4 accent-[#1B3B2B]"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-[#241913]">
                          {opt.label}
                        </span>
                        <span className="block mt-0.5 text-xs sm:text-sm text-[#5D4A3C]">
                          {opt.summary}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Mode & difficulty */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">Who is playing?</span>
                <select
                  value={setupMode}
                  onChange={(e) => setSetupMode(e.target.value as PlayMode)}
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value="solo_vs_bots">You + computer partner vs two bots</option>
                  <option value="pass_and_play">Local pass-and-play (4 people)</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">
                  Computer player style
                </span>
                <select
                  value={setupDifficulty}
                  onChange={(e) => setSetupDifficulty(e.target.value as BotDifficulty)}
                  disabled={setupMode === 'pass_and_play'}
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913] disabled:opacity-50"
                >
                  <option value="easy">Easy</option>
                  <option value="standard">Standard</option>
                  <option value="thoughtful">Thoughtful</option>
                </select>
              </label>
            </div>

            <div className="pt-2 border-t border-[#3B261B]/12 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onOpenHouseRules}
                className="touch-target text-sm font-medium text-[#1B3B2B] hover:underline"
              >
                Adjust other house rules
              </button>

              <button
                type="button"
                disabled={!readyToDeal}
                onClick={() =>
                  onStartNewGame({
                    stockPolicy: setupStockPolicy,
                    mode: setupMode,
                    difficulty: setupDifficulty,
                  })
                }
                className="touch-target rounded-lg bg-[#1B3B2B] px-6 py-3 text-base font-semibold text-[#F6EFE2] hover:bg-[#28523D] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
              >
                {readyToDeal ? 'Deal first hand' : 'Choose stock rule to deal'}
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Pass-and-play privacy screen between human seats
  if (
    game.mode === 'pass_and_play' &&
    !game.passAndPlayReady &&
    game.phase !== 'deal_scoring' &&
    game.phase !== 'game_over' &&
    game.phase !== 'hand_collection'
  ) {
    return (
      <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#1B3B2B] text-[#FCF8EE] p-6">
        <div className="max-w-md w-full rounded-2xl bg-[#241711] border border-[#D8B67A]/40 p-8 text-center shadow-xl">
          <EyeOff className="w-10 h-10 mx-auto text-[#E8B86D]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-3xl font-semibold">
            Pass to {game.playerNames[game.turnSeat]}
          </h1>
          <p className="mt-2 text-sm text-[#DFD3BA]">
            Cards are hidden so nobody else peeks. Tap below when you are ready for your turn.
          </p>
          <button
            type="button"
            onClick={() => onDispatch({ type: 'ACKNOWLEDGE_PASS_COVER' })}
            className="touch-target mt-6 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C8862B] px-5 py-3 text-base font-semibold text-[#1D140E] hover:bg-[#D9973B]"
          >
            <Eye className="w-5 h-5" aria-hidden="true" />
            Show my cards
          </button>
        </div>
      </main>
    );
  }

  const legalBids =
    game.phase === 'bidding'
      ? getLegalBidAmounts(game.rules, game.scores[teamOfSeat(viewerSeat)], game.standingBid)
      : [];
  const dealerMineAllowed = canDealerSayMine(game, viewerSeat);
  const allowedDrawMax =
    game.phase === 'discard_draw'
      ? getAllowedDiscardCount(
          game.rules,
          game.stock.length,
          game.discards.length,
          game.hands[viewerSeat].length
        )
      : 0;

  const kittyDiscardNeeded =
    game.phase === 'kitty_selection' ? Math.max(0, game.hands[viewerSeat].length - 5) : 0;

  const handleCardTap = (cardId: string) => {
    setFeedback(null);

    if (game.phase === 'kitty_selection' && isHumanTurn) {
      setSelectedCardIds((prev) =>
        prev.includes(cardId)
          ? prev.filter((id) => id !== cardId)
          : prev.length < kittyDiscardNeeded
            ? [...prev, cardId]
            : prev
      );
      return;
    }

    if (game.phase === 'discard_draw' && isHumanTurn) {
      setSelectedCardIds((prev) => {
        if (prev.includes(cardId)) return prev.filter((id) => id !== cardId);
        if (prev.length >= allowedDrawMax) {
          clearFeedbackSoon(
            `You may discard at most ${allowedDrawMax} card${allowedDrawMax === 1 ? '' : 's'} under the active stock rule.`
          );
          return prev;
        }
        return [...prev, cardId];
      });
      return;
    }

    if (game.phase === 'playing' && isHumanTurn && legalPlayInfo) {
      if (!legalPlayInfo.legalCardIds.includes(cardId)) {
        clearFeedbackSoon(
          legalPlayInfo.illegalReasons[cardId] ?? 'That card is not legal to play right now.'
        );
        return;
      }
      const res = onDispatch({ type: 'PLAY_CARD', seat: viewerSeat, cardId });
      if (!res.ok && res.error) clearFeedbackSoon(res.error);
    }
  };

  const renderPlaySlot = (seat: SeatIndex) => {
    const play = game.currentHandPlays.find((p) => p.seat === seat);
    const isWinningPlay =
      game.phase === 'hand_collection' && game.lastHand && game.lastHand.winnerSeat === seat;

    return (
      <div className="flex flex-col items-center justify-center min-h-[86px] sm:min-h-[106px]">
        {play ? (
          <PlayingCardView
            card={play.card}
            trump={game.trump}
            size="sm"
            highlightWinner={Boolean(isWinningPlay)}
            ariaLabelSuffix={`played by ${game.playerNames[seat]}`}
          />
        ) : (
          <div
            className="w-14 h-[80px] sm:w-16 sm:h-[92px] rounded-lg border border-dashed border-[#FCF8EE]/35 flex items-center justify-center text-[11px] text-[#FCF8EE]/65"
            aria-label={`Waiting for ${game.playerNames[seat]}`}
          >
            {SEAT_LABELS[seat][0]}
          </div>
        )}
      </div>
    );
  };

  const stockPolicyLabel =
    STOCK_POLICY_OPTIONS.find((o) => o.id === game.rules.stockShortagePolicy)?.shortLabel ??
    'Not set';

  const seatTag = (seat: SeatIndex) => {
    const bits: string[] = [];
    if (game.dealer === seat) bits.push('Dealer');
    if (game.bidder === seat && game.bidAmount !== null) bits.push(`Bid ${game.bidAmount}`);
    if (game.turnSeat === seat && game.phase !== 'deal_scoring' && game.phase !== 'game_over') {
      bits.push('Turn');
    }
    return bits.join(' · ');
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] relative bg-[#2A1A12] text-[#FCF8EE] pb-6 safe-pb">
      {/* Honey-coloured worn wooden kitchen tabletop backdrop */}
      <img
        src={TABLE_WOOD}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="fixed inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-gradient-to-b from-[#1E120C]/65 via-transparent to-[#1E120C]/80 pointer-events-none"
      />

      <div className="relative max-w-6xl mx-auto px-3 sm:px-6 pt-3 sm:pt-4 space-y-3 sm:space-y-4">
        {/* Compact Table Status Bar (all required info, clean unboxed typography) */}
        <section
          aria-label="Match scoreboard and table status"
          className="rounded-xl bg-[#1B3B2B]/92 border border-[#D8B67A]/35 px-4 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 shadow-md"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums">
            <span className="font-display font-semibold text-base text-[#FCF8EE]">
              {game.teamNames[0]}: {game.scores[0]}
            </span>
            <span className="text-[#D8B67A]/70" aria-hidden="true">
              |
            </span>
            <span className="font-display font-semibold text-base text-[#FCF8EE]">
              {game.teamNames[1]}: {game.scores[1]}
            </span>
            <span className="text-xs sm:text-sm text-[#E9DCC3]">
              Deal {game.dealNumber}
              {game.handNumber > 0 ? ` · Hand ${game.handNumber} of 5` : ''}
            </span>
            {game.bidAmount !== null && game.bidder !== null && (
              <span className="text-xs sm:text-sm text-[#E9DCC3]">
                Bid {game.bidAmount} ({game.playerNames[game.bidder]})
              </span>
            )}
            {game.trump && (
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#FCF8EE]">
                Trump:
                <span
                  className={
                    SUIT_META[game.trump].isRed
                      ? 'text-[#F39C94] inline-flex items-center gap-1'
                      : 'text-[#FCF8EE] inline-flex items-center gap-1'
                  }
                >
                  <SuitPip suit={game.trump} className="w-3.5 h-3.5" />
                  {SUIT_META[game.trump].plural}
                </span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#DFD3BA] hidden md:inline tabular-nums">
              Stock: {game.stock.length} · Discards: {game.discards.length}
            </span>
            {game.lastHand && (
              <button
                type="button"
                onClick={() => setShowLastHand((v) => !v)}
                className="touch-target inline-flex items-center gap-1.5 rounded-md border border-[#D8B67A]/40 bg-[#12291E] px-2.5 py-1.5 text-xs font-medium text-[#FCF8EE] hover:bg-[#234C38]"
              >
                <History className="w-3.5 h-3.5" aria-hidden="true" />
                Last hand
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowActiveRules((v) => !v)}
              className="touch-target inline-flex items-center gap-1.5 rounded-md border border-[#D8B67A]/40 bg-[#12291E] px-2.5 py-1.5 text-xs font-medium text-[#FCF8EE] hover:bg-[#234C38]"
              aria-label="View locked house rules for this game"
            >
              <Info className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Rules</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmNewGame(true)}
              className="touch-target inline-flex items-center gap-1.5 rounded-md border border-[#D8B67A]/40 bg-[#12291E] px-2.5 py-1.5 text-xs font-medium text-[#FCF8EE] hover:bg-[#234C38]"
              aria-label="Start a new game"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">New</span>
            </button>
          </div>
        </section>

        {/* Confirm New Game dialog */}
        {confirmNewGame && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm starting a new game"
            className="rounded-xl bg-[#FDF4F2] border border-[#9F2A22]/35 p-4 text-[#241913] flex flex-wrap items-center justify-between gap-3 shadow-lg"
          >
            <p className="text-sm font-medium">
              Start a new game? Your current deal and scores will be cleared.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmNewGame(false);
                  onRequestReset();
                }}
                className="touch-target rounded-lg bg-[#9F2A22] px-4 py-2 text-xs sm:text-sm font-semibold text-white"
              >
                Clear &amp; start new
              </button>
              <button
                type="button"
                onClick={() => setConfirmNewGame(false)}
                className="touch-target rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-4 py-2 text-xs sm:text-sm font-medium"
              >
                Keep playing
              </button>
            </div>
          </div>
        )}

        {/* Active game locked rules panel */}
        {showActiveRules && (
          <div className="rounded-xl bg-[#FCF8EE] border border-[#3B261B]/25 p-4 text-[#241913] text-xs sm:text-sm shadow-lg">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-display font-semibold text-base text-[#1B3B2B] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Locked rules for this game
              </h2>
              <button
                type="button"
                onClick={() => setShowActiveRules(false)}
                className="text-xs font-semibold text-[#1B3B2B] hover:underline"
              >
                Close
              </button>
            </div>
            <p className="text-[#5D4A3C]">
              Stock rule: <strong>{stockPolicyLabel}</strong> · Kitty: {game.rules.kittySize} cards ·
              Dealer’s “mine”: {game.rules.allowDealerMine ? 'On' : 'Off'} · Plain aces:{' '}
              {game.rules.plainAcesHigh ? 'High' : 'Low'} · Reneging: {game.rules.renegingPolicy.replace(/_/g, ' ')} ·
              30 for 60: {game.rules.thirtyForSixty ? 'On' : 'Off'} · Lock:{' '}
              {game.rules.endgameLockThreshold ?? 'Off'} · Target: {game.rules.targetScore}
            </p>
          </div>
        )}

        {/* Last completed hand review panel */}
        {showLastHand && game.lastHand && (
          <div className="rounded-xl bg-[#FCF8EE] border border-[#3B261B]/25 p-4 text-[#241913] shadow-lg">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-display font-semibold text-base text-[#1B3B2B]">
                Last hand (#{game.lastHand.handNumber}) — Won by{' '}
                {game.playerNames[game.lastHand.winnerSeat]} ({cardLabel(game.lastHand.winningCard)})
              </h2>
              <button
                type="button"
                onClick={() => setShowLastHand(false)}
                className="text-xs font-semibold text-[#1B3B2B] hover:underline"
              >
                Close
              </button>
            </div>
            <div className="flex flex-wrap gap-3">
              {game.lastHand.plays.map((p) => (
                <div key={p.card.id} className="flex flex-col items-center gap-1">
                  <PlayingCardView
                    card={p.card}
                    trump={game.trump}
                    size="xs"
                    highlightWinner={p.seat === game.lastHand!.winnerSeat}
                  />
                  <span className="text-[11px] text-[#5D4A3C]">{game.playerNames[p.seat]}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={game.phase==='playing'||game.phase==='hand_collection'?'auction-live-layout':''}>
        <div className="auction-table-pane">
        {/* Partner seat (North) */}
        <div className="flex flex-col items-center gap-1.5 py-1">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#FCF8EE] drop-shadow">
            <span className={game.turnSeat === relativeSeats.north ? 'text-[#F5CC7B] font-bold' : ''}>
              {game.playerNames[relativeSeats.north]}
            </span>
            {seatTag(relativeSeats.north) && (
              <span className="text-[#E9DCC3] text-xs">({seatTag(relativeSeats.north)})</span>
            )}
          </div>
          <div className="flex items-center -space-x-4">
            {Array.from({ length: game.hands[relativeSeats.north].length }).map((_, i) => (
              <CardBack key={i} size="xs" label="Partner's hidden card" />
            ))}
          </div>
        </div>

        {/* Middle row: West | Center Play Zone | East */}
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-5">
          {/* West */}
          <div className="flex flex-col items-center gap-1.5 min-w-[60px] sm:min-w-[84px]">
            <span
              className={`text-xs sm:text-sm font-medium text-center leading-tight drop-shadow ${
                game.turnSeat === relativeSeats.west ? 'text-[#F5CC7B] font-bold' : 'text-[#FCF8EE]'
              }`}
            >
              {game.playerNames[relativeSeats.west]}
            </span>
            {seatTag(relativeSeats.west) && (
              <span className="text-[11px] text-[#E9DCC3] text-center">
                {seatTag(relativeSeats.west)}
              </span>
            )}
            <div className="flex flex-col -space-y-6 mt-1">
              {Array.from({ length: game.hands[relativeSeats.west].length }).map((_, i) => (
                <CardBack key={i} size="xs" label="West hidden card" />
              ))}
            </div>
          </div>

          {/* Center Tabletop Arena */}
          <div className="rounded-2xl bg-[#1A110C]/45 border border-[#FCF8EE]/20 backdrop-blur-[2px] p-3 sm:p-5 flex flex-col items-center justify-center min-h-[260px] sm:min-h-[300px] shadow-inner">
            {/* Playing cards diamond */}
            {(game.phase === 'playing' || game.phase === 'hand_collection') && (
              <div className="grid grid-cols-3 grid-rows-3 items-center justify-items-center gap-1 sm:gap-2 w-full max-w-[280px] sm:max-w-[320px]">
                <div />
                {renderPlaySlot(relativeSeats.north)}
                <div />
                {renderPlaySlot(relativeSeats.west)}
                <div className="flex flex-col items-center justify-center text-center text-[11px] text-[#E9DCC3]">
                  {game.trump && (
                    <span
                      className={`inline-flex flex-col items-center ${
                        SUIT_META[game.trump].isRed ? 'text-[#F39C94]' : 'text-[#FCF8EE]'
                      }`}
                    >
                      <SuitPip suit={game.trump} className="w-6 h-6" />
                    </span>
                  )}
                </div>
                {renderPlaySlot(relativeSeats.east)}
                <div />
                {renderPlaySlot(relativeSeats.south)}
                <div />
              </div>
            )}

            {/* Status / prompt message */}
            <p
              role="status"
              aria-live="polite"
              className="mt-2 text-center text-sm sm:text-base font-medium text-[#FCF8EE] max-w-md"
            >
              {game.statusMessage}
            </p>

            {/* Legal obligation hint during playing */}
            {game.phase === 'playing' && isHumanTurn && legalPlayInfo && (
              <p className="mt-1 text-center text-xs sm:text-sm text-[#F5CC7B]">
                {legalPlayInfo.obligationSummary}
              </p>
            )}

            {/* Inline bidding controls */}
            {game.phase === 'bidding' && isHumanTurn && (
              <div className="mt-4 w-full max-w-md space-y-2.5">
                {game.standingBid !== null && (
                  <p className="text-center text-xs text-[#E9DCC3]">
                    Standing bid: <strong>{game.standingBid}</strong> by{' '}
                    {game.standingBidder !== null ? game.playerNames[game.standingBidder] : ''}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {legalBids.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        const r = onDispatch({
                          type: 'BID',
                          seat: viewerSeat,
                          call: { kind: 'bid', amount: amt },
                        });
                        if (!r.ok && r.error) clearFeedbackSoon(r.error);
                      }}
                      className="touch-target rounded-lg bg-[#FCF8EE] text-[#1B3B2B] font-mono-tabular font-bold px-5 py-2.5 text-base hover:bg-[#EFE4CE] shadow"
                    >
                      {amt}
                    </button>
                  ))}

                  {dealerMineAllowed && game.standingBid !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        const r = onDispatch({
                          type: 'BID',
                          seat: viewerSeat,
                          call: { kind: 'mine', amount: game.standingBid! },
                        });
                        if (!r.ok && r.error) clearFeedbackSoon(r.error);
                      }}
                      className="touch-target rounded-lg bg-[#C8862B] text-[#1D140E] font-bold px-5 py-2.5 text-base hover:bg-[#D9973B] shadow"
                    >
                      Mine ({game.standingBid})
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      const r = onDispatch({
                        type: 'BID',
                        seat: viewerSeat,
                        call: { kind: 'pass' },
                      });
                      if (!r.ok && r.error) clearFeedbackSoon(r.error);
                    }}
                    className="touch-target rounded-lg border border-[#FCF8EE]/45 bg-[#241711]/70 text-[#FCF8EE] font-semibold px-5 py-2.5 text-base hover:bg-[#241711]"
                  >
                    Pass
                  </button>
                </div>
              </div>
            )}

            {/* Bidding history strip */}
            {game.phase === 'bidding' && game.biddingHistory.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#E9DCC3]">
                {game.biddingHistory.slice(-6).map((rec, idx) => (
                  <span key={idx}>
                    {game.playerNames[rec.seat]}:{' '}
                    <strong className="text-[#FCF8EE]">
                      {rec.call.kind === 'pass'
                        ? 'Pass'
                        : rec.call.kind === 'mine'
                          ? `Mine (${rec.call.amount})`
                          : rec.call.amount}
                    </strong>
                  </span>
                ))}
              </div>
            )}

            {/* Trump selection controls */}
            {game.phase === 'trump_selection' && isHumanTurn && (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full max-w-md">
                {(['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]).map((suit) => (
                  <button
                    key={suit}
                    type="button"
                    onClick={() => {
                      const r = onDispatch({ type: 'SELECT_TRUMP', seat: viewerSeat, suit });
                      if (!r.ok && r.error) clearFeedbackSoon(r.error);
                    }}
                    className={`touch-target rounded-xl bg-[#FCF8EE] border border-[#C9BC9E] px-4 py-3 flex items-center justify-center gap-2 font-semibold hover:bg-[#EFE4CE] shadow ${
                      SUIT_META[suit].isRed ? 'text-[#9F2A22]' : 'text-[#1E1916]'
                    }`}
                  >
                    <SuitPip suit={suit} className="w-5 h-5" />
                    <span>{SUIT_META[suit].plural}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Kitty discard confirm */}
            {game.phase === 'kitty_selection' && isHumanTurn && (
              <div className="mt-4 flex flex-col items-center gap-2">
                <p className="text-xs sm:text-sm text-[#F5CC7B]">
                  Select {kittyDiscardNeeded} cards to discard ({selectedCardIds.length}/
                  {kittyDiscardNeeded})
                </p>
                <button
                  type="button"
                  disabled={selectedCardIds.length !== kittyDiscardNeeded}
                  onClick={() => {
                    const r = onDispatch({
                      type: 'DISCARD_KITTY',
                      seat: viewerSeat,
                      cardIds: selectedCardIds,
                    });
                    if (!r.ok && r.error) clearFeedbackSoon(r.error);
                  }}
                  className="touch-target rounded-lg bg-[#C8862B] px-6 py-2.5 text-sm sm:text-base font-semibold text-[#1D140E] disabled:opacity-45 disabled:cursor-not-allowed hover:bg-[#D9973B]"
                >
                  Discard {kittyDiscardNeeded} &amp; keep 5
                </button>
              </div>
            )}

            {/* Discard & draw confirm */}
            {game.phase === 'discard_draw' && isHumanTurn && (
              <div className="mt-4 flex flex-col items-center gap-2 text-center">
                <p className="text-xs sm:text-sm text-[#F5CC7B] tabular-nums">
                  Choose 0–{allowedDrawMax} cards to discard ({selectedCardIds.length} selected) ·
                  Stock left: {game.stock.length}
                  {game.rules.stockShortagePolicy === 'recycle_after_draw'
                    ? ` · Eligible discards: ${game.discards.length}`
                    : ''}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const r = onDispatch({
                        type: 'DISCARD_DRAW',
                        seat: viewerSeat,
                        cardIds: selectedCardIds,
                      });
                      if (!r.ok && r.error) clearFeedbackSoon(r.error);
                    }}
                    className="touch-target rounded-lg bg-[#C8862B] px-6 py-2.5 text-sm sm:text-base font-semibold text-[#1D140E] hover:bg-[#D9973B]"
                  >
                    {selectedCardIds.length === 0
                      ? 'Keep all 5 cards'
                      : `Exchange ${selectedCardIds.length} card${selectedCardIds.length === 1 ? '' : 's'}`}
                  </button>
                </div>
              </div>
            )}

            {/* Hand collection button */}
            {game.phase === 'hand_collection' && (
              <button
                type="button"
                onClick={() => onDispatch({ type: 'COLLECT_HAND' })}
                className="touch-target mt-3 rounded-lg bg-[#C8862B] px-5 py-2.5 text-sm font-semibold text-[#1D140E] hover:bg-[#D9973B]"
              >
                {game.completedHands.length === 4 ? 'Score this deal' : 'Next hand'}
              </button>
            )}

            {/* Deal scoring & Game over breakdown */}
            {(game.phase === 'deal_scoring' || game.phase === 'game_over') &&
              game.currentDealSummary && (
                <div className="mt-3 w-full max-w-lg rounded-xl bg-[#FCF8EE] border border-[#3B261B]/25 p-5 text-[#241913] shadow-lg space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#3B261B]/12 pb-2">
                    <h2 className="font-display text-2xl font-semibold text-[#1B3B2B]">
                      {game.phase === 'game_over' && game.winnerTeam !== null
                        ? `${game.teamNames[game.winnerTeam]} win!`
                        : `Deal ${game.currentDealSummary.dealNumber} summary`}
                    </h2>
                    <span className="text-xs font-medium text-[#5D4A3C]">
                      Bid {game.currentDealSummary.bid} ·{' '}
                      {SUIT_META[game.currentDealSummary.trump].symbol}{' '}
                      {SUIT_META[game.currentDealSummary.trump].plural}
                    </span>
                  </div>

                  <table className="w-full text-sm font-mono-tabular">
                    <thead className="text-xs font-sans text-[#5D4A3C] border-b border-[#3B261B]/12">
                      <tr>
                        <th className="py-1.5 text-left">Team</th>
                        <th className="py-1.5 text-right">Hands</th>
                        <th className="py-1.5 text-right">Bonus</th>
                        <th className="py-1.5 text-right">Change</th>
                        <th className="py-1.5 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#3B261B]/10">
                      {([0, 1] as const).map((t) => {
                        const s = game.currentDealSummary!;
                        return (
                          <tr key={t}>
                            <td className="py-2 font-sans font-semibold text-[#241913]">
                              {game.teamNames[t]}
                              {s.biddingTeam === t ? (
                                <span className="ml-1.5 text-xs font-normal text-[#5D4A3C]">
                                  ({s.bidMade ? 'made' : 'down'})
                                </span>
                              ) : null}
                            </td>
                            <td className="py-2 text-right">{s.handsWon[t]}</td>
                            <td className="py-2 text-right">
                              {s.bonusTeam === t ? `+${s.bonusPoints}` : '0'}
                            </td>
                            <td
                              className={`py-2 text-right font-semibold ${
                                s.scoreChanges[t] < 0 ? 'text-[#9F2A22]' : 'text-[#1B3B2B]'
                              }`}
                            >
                              {s.scoreChanges[t] >= 0
                                ? `+${s.scoreChanges[t]}`
                                : s.scoreChanges[t]}
                            </td>
                            <td className="py-2 text-right font-bold">{s.endingScores[t]}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  <p className="text-xs text-[#5D4A3C] leading-relaxed">
                    {game.currentDealSummary.highestTrumpCard
                      ? `High trump bonus (+5): ${cardLabel(game.currentDealSummary.highestTrumpCard)} played by ${game.playerNames[game.currentDealSummary.highestTrumpSeat!]}.`
                      : `No trump was played in this deal (${game.currentDealSummary.dealTotalPoints} points total).`}
                    {game.currentDealSummary.thirtyForSixtyApplied
                      ? ' 30 for 60 awarded (+60).'
                      : ''}
                    {game.currentDealSummary.lockBlockedTeam !== null
                      ? ` Defensive score lock prevented ${game.teamNames[game.currentDealSummary.lockBlockedTeam]} from scoring.`
                      : ''}
                  </p>

                  <div className="flex flex-wrap gap-3 pt-1">
                    {game.phase === 'deal_scoring' ? (
                      <button
                        type="button"
                        onClick={() => onDispatch({ type: 'START_NEXT_DEAL' })}
                        className="touch-target flex-1 rounded-lg bg-[#1B3B2B] px-5 py-2.5 text-sm sm:text-base font-semibold text-[#F6EFE2] hover:bg-[#28523D]"
                      >
                        Deal next round
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={onRequestReset}
                          className="touch-target flex-1 rounded-lg bg-[#1B3B2B] px-5 py-2.5 text-sm sm:text-base font-semibold text-[#F6EFE2] hover:bg-[#28523D]"
                        >
                          Play again
                        </button>
                        <button
                          type="button"
                          onClick={onBackHome}
                          className="touch-target rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-5 py-2.5 text-sm font-medium text-[#241913] hover:bg-[#EFE4CE]"
                        >
                          Back to games
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
          </div>

          {/* East */}
          <div className="flex flex-col items-center gap-1.5 min-w-[60px] sm:min-w-[84px]">
            <span
              className={`text-xs sm:text-sm font-medium text-center leading-tight drop-shadow ${
                game.turnSeat === relativeSeats.east ? 'text-[#F5CC7B] font-bold' : 'text-[#FCF8EE]'
              }`}
            >
              {game.playerNames[relativeSeats.east]}
            </span>
            {seatTag(relativeSeats.east) && (
              <span className="text-[11px] text-[#E9DCC3] text-center">
                {seatTag(relativeSeats.east)}
              </span>
            )}
            <div className="flex flex-col -space-y-6 mt-1">
              {Array.from({ length: game.hands[relativeSeats.east].length }).map((_, i) => (
                <CardBack key={i} size="xs" label="East hidden card" />
              ))}
            </div>
          </div>
        </div>

        </div>
        <div className="auction-hand-pane">
        {/* Illegal choice / inline feedback banner */}
        {feedback && (
          <div
            role="alert"
            className="mx-auto max-w-lg rounded-lg bg-[#9F2A22] text-[#FCF8EE] px-4 py-2.5 text-center text-sm font-medium shadow-md"
          >
            {feedback}
          </div>
        )}

        {/* Active Player's Hand (South) */}
        <section aria-label="Your cards" className="pt-2">
          <div className="flex items-center justify-center gap-2 mb-2.5 text-xs sm:text-sm font-medium text-[#FCF8EE] drop-shadow">
            <span className={game.turnSeat === viewerSeat ? 'text-[#F5CC7B] font-bold' : ''}>
              {game.playerNames[viewerSeat]}
            </span>
            {seatTag(viewerSeat) && (
              <span className="text-[#E9DCC3] text-xs">({seatTag(viewerSeat)})</span>
            )}
            {game.phase === 'playing' && isHumanTurn && legalPlayInfo?.renegingAvailable && (
              <span className="text-[#F5CC7B] text-xs font-semibold">· Reneging allowed</span>
            )}
          </div>

          <HandOrderControls organizer={organizer} dark />
          <div className="flex items-end justify-center flex-wrap gap-2 sm:gap-3 px-2 py-2">
            {sortedViewerHand.map((card) => {
              const isSelectable =
                isHumanTurn &&
                (game.phase === 'kitty_selection' ||
                  game.phase === 'discard_draw' ||
                  game.phase === 'playing');
              const isLegal =
                game.phase === 'playing' && isHumanTurn && legalPlayInfo
                  ? legalPlayInfo.legalCardIds.includes(card.id)
                  : true;
              const isSelected = selectedCardIds.includes(card.id);

              return (
                <PlayingCardView
                  key={card.id}
                  card={card}
                  trump={game.trump}
                  size={sortedViewerHand.length > 6 ? 'md' : 'lg'}
                  selected={isSelected}
                  selectable={isSelectable}
                  legal={isLegal}
                  dimmed={game.phase === 'playing' && isHumanTurn && !isLegal}
                  onClick={isSelectable ? () => handleCardTap(card.id) : undefined}
                />
              );
            })}
          </div>
        </section>
        </div>
        </div>
      </div>
    </main>
  );
};
