import { DEFAULT_PLAYER_NAMES } from '../playerNames';
import { PlayingCard, Suit } from '../types';
import {
  compareTrumps,
  createAuctionDeck,
  isExcludedCard,
  isTrumpCard,
} from './cards';
import { createSeedFromClock, shuffleWithRng } from './rng';
import {
  determineHandWinner,
  getAllowedDiscardCount,
  getLegalBidAmounts,
  getLegalPlays,
} from './rules';
import {
  ActionResult,
  AuctionAction,
  AuctionGameState,
  AuctionHouseRules,
  BotDifficulty,
  BotObservation,
  CompletedHand,
  DealSummary,
  DEFAULT_HOUSE_RULES,
  nextSeat,
  PlayMode,
  SeatIndex,
  TeamIndex,
  teamOfSeat,
} from './types';

export interface CreateGameOptions {
  rules: AuctionHouseRules;
  mode?: PlayMode;
  difficulty?: BotDifficulty;
  playerNames?: [string, string, string, string];
  teamNames?: [string, string];
  seed?: number;
  dealer?: SeatIndex;
}

export function createInitialGameState(opts: CreateGameOptions): AuctionGameState {
  const seed = (opts.seed ?? createSeedFromClock()) >>> 0;
  const now = new Date().toISOString();
  const dealer: SeatIndex = opts.dealer ?? 0;
  const rulesCopy: AuctionHouseRules = {
    ...DEFAULT_HOUSE_RULES,
    ...opts.rules,
    permittedBids: opts.rules.permittedBids.slice(),
  };

  return {
    version: 1,
    id: `a120-${seed.toString(16)}-${Date.now().toString(36)}`,
    createdAt: now,
    updatedAt: now,
    rules: rulesCopy,
    mode: opts.mode ?? 'solo_vs_bots',
    difficulty: opts.difficulty ?? 'standard',
    playerNames: opts.playerNames ?? [...DEFAULT_PLAYER_NAMES],
    teamNames: opts.teamNames ?? ['Us (South & North)', 'Them (West & East)'],
    seed,
    rngState: seed,
    phase: 'setup',
    dealNumber: 0,
    dealer,
    scores: [0, 0],
    hands: [[], [], [], []],
    kitty: [],
    kittyPickedUp: false,
    stock: [],
    discards: [],
    turnSeat: nextSeat(dealer),
    biddingHistory: [],
    passedSeats: [],
    standingBid: null,
    standingBidder: null,
    mineChallengeSeat: null,
    dealerRepliedMineAt: null,
    bidder: null,
    bidAmount: null,
    trump: null,
    drawOrder: [
      nextSeat(dealer),
      nextSeat(nextSeat(dealer)),
      nextSeat(nextSeat(nextSeat(dealer))),
      dealer,
    ],
    drawStep: 0,
    recycledCount: 0,
    handNumber: 0,
    currentLeadSeat: null,
    currentHandPlays: [],
    completedHands: [],
    lastHand: null,
    highestTrumpPlayed: null,
    currentDealSummary: null,
    dealHistory: [],
    winnerTeam: null,
    statusMessage: 'Choose your replacement-stock rule before dealing.',
    passAndPlayReady: true,
  };
}

/**
 * Verifies the 40-card conservation invariant across every zone in the deal.
 */
export function verifyCardConservation(state: AuctionGameState): {
  ok: boolean;
  total: number;
  error?: string;
} {
  if (state.phase === 'setup') {
    return { ok: true, total: 0 };
  }
  const all: PlayingCard[] = [
    ...state.hands[0],
    ...state.hands[1],
    ...state.hands[2],
    ...state.hands[3],
    ...state.kitty,
    ...state.stock,
    ...state.discards,
    ...state.currentHandPlays.map((p) => p.card),
    ...state.completedHands.flatMap((h) => h.plays.map((p) => p.card)),
  ];

  if (all.length !== 40) {
    return { ok: false, total: all.length, error: `Expected 40 cards, found ${all.length}.` };
  }
  const seen = new Set<string>();
  for (const c of all) {
    if (isExcludedCard(c)) {
      return { ok: false, total: all.length, error: `Excluded card leaked into play: ${c.id}.` };
    }
    if (seen.has(c.id)) {
      return { ok: false, total: all.length, error: `Duplicate card detected: ${c.id}.` };
    }
    seen.add(c.id);
  }
  return { ok: true, total: 40 };
}

export function canDealerSayMine(state: AuctionGameState, seat: SeatIndex): boolean {
  if (state.phase !== 'bidding') return false;
  if (!state.rules.allowDealerMine) return false;
  if (seat !== state.dealer) return false;
  if (state.standingBid === null || state.standingBidder === null) return false;
  if (state.standingBidder === state.dealer) return false;
  if (state.passedSeats.includes(seat)) return false;

  // Endgame minimum bid check applies to dealer saying "mine" too
  const team = teamOfSeat(seat);
  const teamScore = state.scores[team];
  if (
    state.rules.endgameMinBid !== null &&
    state.rules.endgameLockThreshold !== null &&
    teamScore >= state.rules.endgameLockThreshold &&
    state.standingBid < state.rules.endgameMinBid
  ) {
    return false;
  }
  return true;
}

export function getMaxPermittedBid(rules: AuctionHouseRules): number {
  return Math.max(...rules.permittedBids);
}

function dealCards(state: AuctionGameState, sameDealer: boolean): AuctionGameState {
  const deck = createAuctionDeck();
  const shuffled = shuffleWithRng(deck, state.rngState);
  let cursor = 0;

  const hands: [PlayingCard[], PlayingCard[], PlayingCard[], PlayingCard[]] = [[], [], [], []];
  const dealer = sameDealer ? state.dealer : nextSeat(state.dealer);
  const dealOrder: SeatIndex[] = [
    nextSeat(dealer),
    nextSeat(nextSeat(dealer)),
    nextSeat(nextSeat(nextSeat(dealer))),
    dealer,
  ];

  // Authentic dealing packets: 3 cards each, then 2 cards each
  for (const seat of dealOrder) {
    hands[seat].push(...shuffled.items.slice(cursor, cursor + 3));
    cursor += 3;
  }
  for (const seat of dealOrder) {
    hands[seat].push(...shuffled.items.slice(cursor, cursor + 2));
    cursor += 2;
  }

  const kitty = shuffled.items.slice(cursor, cursor + state.rules.kittySize);
  cursor += state.rules.kittySize;
  const stock = shuffled.items.slice(cursor);

  const firstBidder = nextSeat(dealer);
  const newDealNumber = sameDealer && state.dealNumber > 0 ? state.dealNumber : state.dealNumber + 1;

  return {
    ...state,
    updatedAt: new Date().toISOString(),
    rngState: shuffled.nextState,
    phase: 'bidding',
    dealNumber: newDealNumber,
    dealer,
    hands,
    kitty,
    kittyPickedUp: false,
    stock,
    discards: [],
    turnSeat: firstBidder,
    biddingHistory: [],
    passedSeats: [],
    standingBid: null,
    standingBidder: null,
    mineChallengeSeat: null,
    dealerRepliedMineAt: null,
    bidder: null,
    bidAmount: null,
    trump: null,
    drawOrder: dealOrder,
    drawStep: 0,
    recycledCount: 0,
    handNumber: 0,
    currentLeadSeat: null,
    currentHandPlays: [],
    completedHands: [],
    lastHand: null,
    highestTrumpPlayed: null,
    currentDealSummary: null,
    winnerTeam: null,
    passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
    statusMessage: `${state.playerNames[dealer]} dealt. ${state.playerNames[firstBidder]} opens the bidding.`,
  };
}

function advanceToTrumpSelection(
  state: AuctionGameState,
  bidder: SeatIndex,
  bidAmount: number,
  message: string
): AuctionGameState {
  return {
    ...state,
    updatedAt: new Date().toISOString(),
    phase: 'trump_selection',
    bidder,
    bidAmount,
    turnSeat: bidder,
    mineChallengeSeat: null,
    passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
    statusMessage: message,
  };
}

function advanceToDiscardOrPlay(state: AuctionGameState): AuctionGameState {
  const firstDrawer = nextSeat(state.dealer);
  const order: SeatIndex[] = [
    firstDrawer,
    nextSeat(firstDrawer),
    nextSeat(nextSeat(firstDrawer)),
    state.dealer,
  ];
  const filteredOrder = state.rules.bidderDrawsAfterKitty
    ? order
    : order.filter((s) => s !== state.bidder);

  if (filteredOrder.length === 0 || state.rules.maxDiscardsPerPlayer === 0) {
    return beginPlayingPhase({
      ...state,
      drawOrder: filteredOrder,
      drawStep: filteredOrder.length,
    });
  }

  const nextDrawer = filteredOrder[0];
  return {
    ...state,
    updatedAt: new Date().toISOString(),
    phase: 'discard_draw',
    drawOrder: filteredOrder,
    drawStep: 0,
    turnSeat: nextDrawer,
    passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
    statusMessage: `${state.playerNames[nextDrawer]} may discard and draw replacement cards.`,
  };
}

function beginPlayingPhase(state: AuctionGameState): AuctionGameState {
  const bidder = state.bidder!;
  const openingLeader: SeatIndex =
    state.rules.openingLeadPolicy === 'bidder' ? bidder : nextSeat(bidder);

  return {
    ...state,
    updatedAt: new Date().toISOString(),
    phase: 'playing',
    handNumber: 1,
    currentLeadSeat: openingLeader,
    turnSeat: openingLeader,
    currentHandPlays: [],
    passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
    statusMessage: `${state.playerNames[openingLeader]} leads hand 1.`,
  };
}

function settleDeal(state: AuctionGameState): AuctionGameState {
  const bidder = state.bidder!;
  const bid = state.bidAmount!;
  const trump = state.trump!;
  const biddingTeam: TeamIndex = teamOfSeat(bidder);
  const defendingTeam: TeamIndex = biddingTeam === 0 ? 1 : 0;

  const handsWon: [number, number] = [0, 0];
  for (const h of state.completedHands) {
    handsWon[teamOfSeat(h.winnerSeat)] += 1;
  }
  const handPoints: [number, number] = [handsWon[0] * 5, handsWon[1] * 5];

  let bonusTeam: TeamIndex | null = null;
  let bonusPoints = 0;
  let highestTrumpCard: PlayingCard | null = null;
  let highestTrumpSeat: SeatIndex | null = null;

  if (state.highestTrumpPlayed) {
    highestTrumpCard = state.highestTrumpPlayed.card;
    highestTrumpSeat = state.highestTrumpPlayed.seat;
    bonusTeam = teamOfSeat(state.highestTrumpPlayed.seat);
    bonusPoints = 5;
  } else if (state.rules.noTrumpBonusPolicy === 'last_hand_winner_30') {
    const lastHand = state.completedHands[state.completedHands.length - 1];
    if (lastHand) {
      bonusTeam = teamOfSeat(lastHand.winnerSeat);
      bonusPoints = 5;
    }
  }

  const capturedPoints: [number, number] = [
    handPoints[0] + (bonusTeam === 0 ? bonusPoints : 0),
    handPoints[1] + (bonusTeam === 1 ? bonusPoints : 0),
  ];
  const dealTotalPoints = capturedPoints[0] + capturedPoints[1];

  const isThirtyBid = bid === 30;
  const bidMade = isThirtyBid
    ? handsWon[biddingTeam] === 5
    : capturedPoints[biddingTeam] >= bid;

  const thirtyForSixtyApplied = isThirtyBid && bidMade && state.rules.thirtyForSixty;

  const startingScores: [number, number] = [state.scores[0], state.scores[1]];
  const scoreChanges: [number, number] = [0, 0];
  let lockBlockedTeam: TeamIndex | null = null;

  if (bidMade) {
    scoreChanges[biddingTeam] = thirtyForSixtyApplied ? 60 : capturedPoints[biddingTeam];
  } else {
    scoreChanges[biddingTeam] = -bid;
  }

  // Non-bidding team scores captured points unless defensive score lock applies
  const defenderScore = startingScores[defendingTeam];
  const lockActive =
    state.rules.endgameLockThreshold !== null &&
    defenderScore >= state.rules.endgameLockThreshold;

  if (lockActive) {
    scoreChanges[defendingTeam] = 0;
    if (capturedPoints[defendingTeam] > 0) {
      lockBlockedTeam = defendingTeam;
    }
  } else {
    scoreChanges[defendingTeam] = capturedPoints[defendingTeam];
  }

  const endingScores: [number, number] = [
    startingScores[0] + scoreChanges[0],
    startingScores[1] + scoreChanges[1],
  ];

  // Determine winner AFTER settling the deal; bidding team has priority if both reach target
  let winningTeam: TeamIndex | null = null;
  const biddingQualifies = endingScores[biddingTeam] >= state.rules.targetScore;
  const defendingQualifies = endingScores[defendingTeam] >= state.rules.targetScore && !lockActive;

  if (biddingQualifies && bidMade) {
    winningTeam = biddingTeam;
  } else if (defendingQualifies) {
    winningTeam = defendingTeam;
  } else if (biddingQualifies) {
    winningTeam = biddingTeam;
  }

  const summary: DealSummary = {
    dealNumber: state.dealNumber,
    dealer: state.dealer,
    bidder,
    biddingTeam,
    bid,
    trump,
    handsWon,
    handPoints,
    highestTrumpCard,
    highestTrumpSeat,
    bonusTeam,
    bonusPoints,
    dealTotalPoints,
    capturedPoints,
    bidMade,
    thirtyForSixtyApplied,
    lockBlockedTeam,
    startingScores,
    scoreChanges,
    endingScores,
    winningTeam,
  };

  const bidTeamLabel = state.teamNames[biddingTeam];
  const msg = winningTeam !== null
    ? `${state.teamNames[winningTeam]} win the game (${endingScores[winningTeam]} pts)!`
    : bidMade
      ? `${bidTeamLabel} made their bid of ${bid} (+${scoreChanges[biddingTeam]}).`
      : `${bidTeamLabel} went down on ${bid} (${scoreChanges[biddingTeam]}).`;

  return {
    ...state,
    updatedAt: new Date().toISOString(),
    phase: winningTeam !== null ? 'game_over' : 'deal_scoring',
    scores: endingScores,
    currentDealSummary: summary,
    dealHistory: [...state.dealHistory, summary],
    winnerTeam: winningTeam,
    passAndPlayReady: true,
    statusMessage: msg,
  };
}

function nextActiveSeat(from: SeatIndex, passed: readonly SeatIndex[]): SeatIndex | null {
  let cursor = nextSeat(from);
  for (let i = 0; i < 4; i++) {
    if (!passed.includes(cursor)) return cursor;
    cursor = nextSeat(cursor);
  }
  return null;
}

export function applyAuctionAction(
  state: AuctionGameState,
  action: AuctionAction
): ActionResult {
  const fail = (error: string): ActionResult => ({ ok: false, state, error });

  switch (action.type) {
    case 'ACKNOWLEDGE_PASS_COVER': {
      return {
        ok: true,
        state: { ...state, passAndPlayReady: true, updatedAt: new Date().toISOString() },
      };
    }

    case 'START_DEAL': {
      if (state.phase !== 'setup') {
        return fail('A deal can only be started from setup.');
      }
      if (state.rules.stockShortagePolicy === 'unselected') {
        return fail('Please choose a replacement-stock rule before dealing.');
      }
      const next = dealCards(state, true);
      const check = verifyCardConservation(next);
      if (!check.ok) return fail(check.error ?? 'Card conservation error.');
      return { ok: true, state: next };
    }

    case 'BID': {
      if (state.phase !== 'bidding') {
        return fail('Bidding is not active right now.');
      }
      if (action.seat !== state.turnSeat) {
        return fail(`It is ${state.playerNames[state.turnSeat]}'s turn to call.`);
      }
      if (state.passedSeats.includes(action.seat)) {
        return fail('That player has already passed this auction.');
      }

      const team = teamOfSeat(action.seat);
      const legalBids = getLegalBidAmounts(state.rules, state.scores[team], state.standingBid);
      const maxBid = getMaxPermittedBid(state.rules);
      const call = action.call;
      const newHistory = [...state.biddingHistory, { seat: action.seat, call }];

      // Case 1: Dealer's "mine" head-to-head challenge is active
      if (state.mineChallengeSeat !== null) {
        if (action.seat === state.mineChallengeSeat) {
          // Displaced bidder responding to dealer's "mine"
          if (call.kind === 'mine') {
            return fail('Only the dealer can say "mine".');
          }
          if (call.kind === 'pass') {
            const passed = [...state.passedSeats, action.seat];
            const dealer = state.dealer;
            const bid = state.standingBid!;
            return {
              ok: true,
              state: advanceToTrumpSelection(
                {
                  ...state,
                  biddingHistory: newHistory,
                  passedSeats: passed,
                  mineChallengeSeat: null,
                },
                dealer,
                bid,
                `${state.playerNames[dealer]} takes the bid at ${bid} ("mine"). Name trump before seeing the kitty.`
              ),
            };
          }
          if (call.kind === 'bid') {
            if (!legalBids.includes(call.amount)) {
              return fail(`Bid ${call.amount} is not legal here.`);
            }
            // Raise goes back to dealer!
            return {
              ok: true,
              state: {
                ...state,
                updatedAt: new Date().toISOString(),
                biddingHistory: newHistory,
                standingBid: call.amount,
                standingBidder: action.seat,
                turnSeat: state.dealer,
                passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
                statusMessage: `${state.playerNames[action.seat]} raised to ${call.amount}. Back to ${state.playerNames[state.dealer]} (dealer).`,
              },
            };
          }
        } else if (action.seat === state.dealer) {
          // Dealer replying to the displaced bidder's raise
          if (call.kind === 'pass') {
            const passed = [...state.passedSeats, action.seat];
            const winner = state.standingBidder!;
            const bid = state.standingBid!;
            return {
              ok: true,
              state: advanceToTrumpSelection(
                {
                  ...state,
                  biddingHistory: newHistory,
                  passedSeats: passed,
                  mineChallengeSeat: null,
                },
                winner,
                bid,
                `${state.playerNames[winner]} wins the bid at ${bid}. Name trump before seeing the kitty.`
              ),
            };
          }
          if (call.kind === 'mine') {
            if (!canDealerSayMine(state, action.seat) || call.amount !== state.standingBid) {
              return fail('Dealer cannot say "mine" at that amount right now.');
            }
            if (call.amount >= maxBid) {
              return {
                ok: true,
                state: advanceToTrumpSelection(
                  {
                    ...state,
                    biddingHistory: newHistory,
                    standingBidder: action.seat,
                    dealerRepliedMineAt: call.amount,
                    mineChallengeSeat: null,
                  },
                  action.seat,
                  call.amount,
                  `${state.playerNames[action.seat]} said "mine" at ${call.amount} — auction closed! Name trump.`
                ),
              };
            }
            const displaced = state.standingBidder!;
            return {
              ok: true,
              state: {
                ...state,
                updatedAt: new Date().toISOString(),
                biddingHistory: newHistory,
                standingBidder: action.seat,
                mineChallengeSeat: displaced,
                dealerRepliedMineAt: call.amount,
                turnSeat: displaced,
                passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
                statusMessage: `${state.playerNames[action.seat]} said "mine" at ${call.amount}! ${state.playerNames[displaced]} may raise or pass.`,
              },
            };
          }
          if (call.kind === 'bid') {
            if (!legalBids.includes(call.amount)) {
              return fail(`Bid ${call.amount} is not legal here.`);
            }
            if (call.amount >= maxBid) {
              return {
                ok: true,
                state: advanceToTrumpSelection(
                  {
                    ...state,
                    biddingHistory: newHistory,
                    standingBid: call.amount,
                    standingBidder: action.seat,
                    mineChallengeSeat: null,
                  },
                  action.seat,
                  call.amount,
                  `${state.playerNames[action.seat]} bid ${call.amount} (maximum). Name trump.`
                ),
              };
            }
            const displaced = state.standingBidder!;
            return {
              ok: true,
              state: {
                ...state,
                updatedAt: new Date().toISOString(),
                biddingHistory: newHistory,
                standingBid: call.amount,
                standingBidder: action.seat,
                mineChallengeSeat: displaced,
                turnSeat: displaced,
                passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
                statusMessage: `${state.playerNames[action.seat]} raised to ${call.amount}.`,
              },
            };
          }
        }
      }

      // Case 2: Normal clockwise bidding round
      if (call.kind === 'mine') {
        if (!canDealerSayMine(state, action.seat) || call.amount !== state.standingBid) {
          return fail('Only the dealer may say "mine" to match the standing bid.');
        }
        if (call.amount >= maxBid) {
          return {
            ok: true,
            state: advanceToTrumpSelection(
              {
                ...state,
                biddingHistory: newHistory,
                standingBidder: action.seat,
                dealerRepliedMineAt: call.amount,
                mineChallengeSeat: null,
              },
              action.seat,
              call.amount,
              `${state.playerNames[action.seat]} said "mine" at ${call.amount} — auction closed! Name trump.`
            ),
          };
        }
        const displaced = state.standingBidder!;
        return {
          ok: true,
          state: {
            ...state,
            updatedAt: new Date().toISOString(),
            biddingHistory: newHistory,
            standingBidder: action.seat,
            mineChallengeSeat: displaced,
            dealerRepliedMineAt: call.amount,
            turnSeat: displaced,
            passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
            statusMessage: `${state.playerNames[action.seat]} said "mine" at ${call.amount}. ${state.playerNames[displaced]} may raise or pass.`,
          },
        };
      }

      if (call.kind === 'pass') {
        const passed = [...state.passedSeats, action.seat];
        const remaining = ([0, 1, 2, 3] as SeatIndex[]).filter((s) => !passed.includes(s));

        if (state.standingBidder === null && remaining.length === 0) {
          // Everyone passed!
          if (state.rules.allPassPolicy === 'dealer_forced_15') {
            const dealerTeam = teamOfSeat(state.dealer);
            const forcedMin =
              state.rules.endgameMinBid !== null &&
              state.rules.endgameLockThreshold !== null &&
              state.scores[dealerTeam] >= state.rules.endgameLockThreshold
                ? state.rules.endgameMinBid
                : state.rules.minBidBase;
            return {
              ok: true,
              state: advanceToTrumpSelection(
                {
                  ...state,
                  biddingHistory: newHistory,
                  passedSeats: passed,
                  standingBid: forcedMin,
                  standingBidder: state.dealer,
                },
                state.dealer,
                forcedMin,
                `Everyone passed. By house rule, ${state.playerNames[state.dealer]} takes the bid at ${forcedMin}.`
              ),
            };
          }
          // Default: redeal same dealer without scoring
          const redealt = dealCards(
            {
              ...state,
              biddingHistory: newHistory,
            },
            true
          );
          return {
            ok: true,
            state: {
              ...redealt,
              statusMessage: `Everyone passed — deal cancelled without scoring. ${state.playerNames[state.dealer]} redealt.`,
            },
          };
        }

        if (state.standingBidder !== null && remaining.length === 1 && remaining[0] === state.standingBidder) {
          const winner = state.standingBidder;
          const bid = state.standingBid!;
          return {
            ok: true,
            state: advanceToTrumpSelection(
              {
                ...state,
                biddingHistory: newHistory,
                passedSeats: passed,
              },
              winner,
              bid,
              `${state.playerNames[winner]} wins the bid at ${bid}. Name trump before seeing the kitty.`
            ),
          };
        }

        const next = nextActiveSeat(action.seat, passed);
        if (next === null) {
          return fail('Unable to determine next bidder.');
        }
        return {
          ok: true,
          state: {
            ...state,
            updatedAt: new Date().toISOString(),
            biddingHistory: newHistory,
            passedSeats: passed,
            turnSeat: next,
            passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
            statusMessage: `${state.playerNames[action.seat]} passed. ${state.playerNames[next]}'s call.`,
          },
        };
      }

      if (call.kind === 'bid') {
        if (!legalBids.includes(call.amount)) {
          return fail(
            legalBids.length === 0
              ? 'No higher bid is available — you must pass.'
              : `Bid ${call.amount} is not legal. Legal bids: ${legalBids.join(', ')}.`
          );
        }
        const remaining = ([0, 1, 2, 3] as SeatIndex[]).filter(
          (s) => !state.passedSeats.includes(s)
        );
        // If everyone else already passed, winning bid ends auction
        if (remaining.length === 1 && remaining[0] === action.seat) {
          return {
            ok: true,
            state: advanceToTrumpSelection(
              {
                ...state,
                biddingHistory: newHistory,
                standingBid: call.amount,
                standingBidder: action.seat,
              },
              action.seat,
              call.amount,
              `${state.playerNames[action.seat]} wins the bid at ${call.amount}. Name trump.`
            ),
          };
        }
        // If bid is maximum and dealer cannot say "mine", ends immediately
        const dealerCanMineAtMax =
          action.seat !== state.dealer &&
          state.rules.allowDealerMine &&
          !state.passedSeats.includes(state.dealer);
        if (call.amount >= maxBid && !dealerCanMineAtMax) {
          return {
            ok: true,
            state: advanceToTrumpSelection(
              {
                ...state,
                biddingHistory: newHistory,
                standingBid: call.amount,
                standingBidder: action.seat,
              },
              action.seat,
              call.amount,
              `${state.playerNames[action.seat]} wins the bid at ${call.amount}! Name trump before seeing the kitty.`
            ),
          };
        }
        // Find next bidder
        let next = nextActiveSeat(action.seat, state.passedSeats);
        if (next === null || next === action.seat) {
          return {
            ok: true,
            state: advanceToTrumpSelection(
              {
                ...state,
                biddingHistory: newHistory,
                standingBid: call.amount,
                standingBidder: action.seat,
              },
              action.seat,
              call.amount,
              `${state.playerNames[action.seat]} wins the bid at ${call.amount}. Name trump.`
            ),
          };
        }
        return {
          ok: true,
          state: {
            ...state,
            updatedAt: new Date().toISOString(),
            biddingHistory: newHistory,
            standingBid: call.amount,
            standingBidder: action.seat,
            turnSeat: next,
            passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
            statusMessage: `${state.playerNames[action.seat]} bid ${call.amount}. ${state.playerNames[next]}'s call.`,
          },
        };
      }

      return fail('Unknown bid call.');
    }

    case 'SELECT_TRUMP': {
      if (state.phase !== 'trump_selection') {
        return fail('Not in trump selection phase.');
      }
      if (action.seat !== state.bidder) {
        return fail('Only the winning bidder names trump.');
      }
      const suit: Suit = action.suit;

      if (state.rules.kittySize === 0) {
        return {
          ok: true,
          state: advanceToDiscardOrPlay({
            ...state,
            trump: suit,
            kittyPickedUp: true,
          }),
        };
      }

      // Add kitty cards to bidder's hand for selection
      const hands: [PlayingCard[], PlayingCard[], PlayingCard[], PlayingCard[]] = [
        state.hands[0].slice(),
        state.hands[1].slice(),
        state.hands[2].slice(),
        state.hands[3].slice(),
      ];
      hands[action.seat] = [...hands[action.seat], ...state.kitty];

      return {
        ok: true,
        state: {
          ...state,
          updatedAt: new Date().toISOString(),
          trump: suit,
          hands,
          kitty: [],
          kittyPickedUp: true,
          phase: 'kitty_selection',
          turnSeat: action.seat,
          statusMessage: `${state.playerNames[action.seat]} named ${suit} as trump and picked up the ${state.rules.kittySize}-card kitty. Discard ${state.rules.kittySize} cards to return to 5.`,
        },
      };
    }

    case 'DISCARD_KITTY': {
      if (state.phase !== 'kitty_selection') {
        return fail('Not in kitty selection phase.');
      }
      if (action.seat !== state.bidder) {
        return fail('Only the winning bidder selects from the kitty.');
      }
      const myHand = state.hands[action.seat];
      const requiredDiscard = myHand.length - 5;
      const uniqueIds = new Set(action.cardIds);
      if (uniqueIds.size !== action.cardIds.length) {
        return fail('Duplicate card IDs selected for discard.');
      }
      if (action.cardIds.length !== requiredDiscard) {
        return fail(`Discard exactly ${requiredDiscard} cards so you hold 5.`);
      }
      const handMap = new Map(myHand.map((c) => [c.id, c]));
      for (const id of action.cardIds) {
        if (!handMap.has(id)) {
          return fail('You can only discard cards currently in your hand.');
        }
      }

      const discarded: PlayingCard[] = [];
      const kept: PlayingCard[] = [];
      for (const c of myHand) {
        if (uniqueIds.has(c.id)) discarded.push(c);
        else kept.push(c);
      }

      const hands: [PlayingCard[], PlayingCard[], PlayingCard[], PlayingCard[]] = [
        state.hands[0].slice(),
        state.hands[1].slice(),
        state.hands[2].slice(),
        state.hands[3].slice(),
      ];
      hands[action.seat] = kept;

      const updated: AuctionGameState = {
        ...state,
        hands,
        discards: [...state.discards, ...discarded],
      };

      const check = verifyCardConservation(updated);
      if (!check.ok) return fail(check.error ?? 'Card conservation error.');

      return { ok: true, state: advanceToDiscardOrPlay(updated) };
    }

    case 'DISCARD_DRAW': {
      if (state.phase !== 'discard_draw') {
        return fail('Not in discard and draw phase.');
      }
      if (action.seat !== state.turnSeat) {
        return fail(`It is ${state.playerNames[state.turnSeat]}'s turn to discard.`);
      }
      const myHand = state.hands[action.seat];
      const uniqueIds = new Set(action.cardIds);
      if (uniqueIds.size !== action.cardIds.length) {
        return fail('Duplicate card IDs in discard request.');
      }

      const allowedMax = getAllowedDiscardCount(
        state.rules,
        state.stock.length,
        state.discards.length,
        myHand.length
      );
      if (action.cardIds.length > allowedMax) {
        return fail(
          `You may discard at most ${allowedMax} card${allowedMax === 1 ? '' : 's'} under the active stock rule.`
        );
      }

      const handSet = new Set(myHand.map((c) => c.id));
      for (const id of action.cardIds) {
        if (!handSet.has(id)) {
          return fail('You can only discard cards currently in your hand.');
        }
      }

      const kept: PlayingCard[] = [];
      const thrown: PlayingCard[] = [];
      for (const c of myHand) {
        if (uniqueIds.has(c.id)) thrown.push(c);
        else kept.push(c);
      }

      // Draw replacements strictly from stock, recycling eligible prior discards ONLY if selected
      let stock = state.stock.slice();
      let discards = state.discards.slice();
      let rngState = state.rngState;
      let recycledCount = state.recycledCount;
      const drawn: PlayingCard[] = [];

      const need = thrown.length;
      while (drawn.length < need) {
        if (stock.length === 0) {
          if (state.rules.stockShortagePolicy !== 'recycle_after_draw' || discards.length === 0) {
            return fail('Not enough replacement cards in stock for that discard.');
          }
          // Double-check no excluded low card ever re-enters
          const eligible = discards.filter((c) => !isExcludedCard(c));
          const reshuffled = shuffleWithRng(eligible, rngState);
          rngState = reshuffled.nextState;
          stock = reshuffled.items;
          discards = [];
          recycledCount += 1;
        }
        const card = stock.shift();
        if (card) drawn.push(card);
      }

      // Add this player's newly thrown cards to discards AFTER their draw completes
      discards.push(...thrown);

      const hands: [PlayingCard[], PlayingCard[], PlayingCard[], PlayingCard[]] = [
        state.hands[0].slice(),
        state.hands[1].slice(),
        state.hands[2].slice(),
        state.hands[3].slice(),
      ];
      hands[action.seat] = [...kept, ...drawn];

      const nextStep = state.drawStep + 1;
      const intermediate: AuctionGameState = {
        ...state,
        updatedAt: new Date().toISOString(),
        hands,
        stock,
        discards,
        rngState,
        recycledCount,
        drawStep: nextStep,
      };

      const check = verifyCardConservation(intermediate);
      if (!check.ok) return fail(check.error ?? 'Card conservation error.');

      if (nextStep >= state.drawOrder.length) {
        return { ok: true, state: beginPlayingPhase(intermediate) };
      }

      const nextDrawer = state.drawOrder[nextStep];
      const recycleNote =
        recycledCount > state.recycledCount ? ' (Eligible discards were reshuffled into stock.)' : '';
      return {
        ok: true,
        state: {
          ...intermediate,
          turnSeat: nextDrawer,
          passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
          statusMessage: `${state.playerNames[action.seat]} exchanged ${thrown.length} card${thrown.length === 1 ? '' : 's'}.${recycleNote} ${state.playerNames[nextDrawer]}'s turn to discard.`,
        },
      };
    }

    case 'PLAY_CARD': {
      if (state.phase !== 'playing') {
        return fail('Not currently playing cards.');
      }
      if (action.seat !== state.turnSeat) {
        return fail(`It is ${state.playerNames[state.turnSeat]}'s turn to play.`);
      }
      const trump = state.trump!;
      const myHand = state.hands[action.seat];
      const card = myHand.find((c) => c.id === action.cardId);
      if (!card) {
        return fail('Card is not in that player’s hand.');
      }

      const legal = getLegalPlays(
        myHand,
        state.currentHandPlays,
        trump,
        state.rules,
        state.bidAmount,
        state.handNumber
      );
      if (!legal.legalCardIds.includes(action.cardId)) {
        return fail(legal.illegalReasons[action.cardId] ?? 'That card is not legal to play right now.');
      }

      const hands: [PlayingCard[], PlayingCard[], PlayingCard[], PlayingCard[]] = [
        state.hands[0].slice(),
        state.hands[1].slice(),
        state.hands[2].slice(),
        state.hands[3].slice(),
      ];
      hands[action.seat] = myHand.filter((c) => c.id !== action.cardId);

      const currentHandPlays = [...state.currentHandPlays, { seat: action.seat, card }];

      let highestTrumpPlayed = state.highestTrumpPlayed;
      if (isTrumpCard(card, trump)) {
        if (!highestTrumpPlayed || compareTrumps(card, highestTrumpPlayed.card, trump) > 0) {
          highestTrumpPlayed = { card, seat: action.seat };
        }
      }

      if (currentHandPlays.length === 4) {
        const winningPlay = determineHandWinner(
          currentHandPlays,
          trump,
          state.rules.plainAcesHigh
        );
        const completedHand: CompletedHand = {
          handNumber: state.handNumber,
          leadSeat: currentHandPlays[0].seat,
          plays: currentHandPlays,
          winnerSeat: winningPlay.seat,
          winningCard: winningPlay.card,
          points: 5,
        };
        const updated: AuctionGameState = {
          ...state,
          updatedAt: new Date().toISOString(),
          hands,
          currentHandPlays,
          highestTrumpPlayed,
          phase: 'hand_collection',
          turnSeat: winningPlay.seat,
          lastHand: completedHand,
          statusMessage: `${state.playerNames[winningPlay.seat]} wins hand ${state.handNumber}!`,
        };
        return { ok: true, state: updated };
      }

      const next = nextSeat(action.seat);
      const updated: AuctionGameState = {
        ...state,
        updatedAt: new Date().toISOString(),
        hands,
        currentHandPlays,
        highestTrumpPlayed,
        turnSeat: next,
        passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
        statusMessage: `${state.playerNames[next]}'s turn to play.`,
      };
      return { ok: true, state: updated };
    }

    case 'COLLECT_HAND': {
      if (state.phase !== 'hand_collection') {
        return fail('No completed hand to collect.');
      }
      const hand = state.lastHand!;
      const completedHands = [...state.completedHands, hand];

      if (completedHands.length === 5) {
        const readyToSettle: AuctionGameState = {
          ...state,
          currentHandPlays: [],
          completedHands,
        };
        const check = verifyCardConservation(readyToSettle);
        if (!check.ok) return fail(check.error ?? 'Card conservation error.');
        return { ok: true, state: settleDeal(readyToSettle) };
      }

      const updated: AuctionGameState = {
        ...state,
        updatedAt: new Date().toISOString(),
        currentHandPlays: [],
        completedHands,
        phase: 'playing',
        handNumber: completedHands.length + 1,
        currentLeadSeat: hand.winnerSeat,
        turnSeat: hand.winnerSeat,
        passAndPlayReady: state.mode === 'solo_vs_bots' ? true : false,
        statusMessage: `${state.playerNames[hand.winnerSeat]} won hand ${hand.handNumber} and leads hand ${completedHands.length + 1}.`,
      };
      const check = verifyCardConservation(updated);
      if (!check.ok) return fail(check.error ?? 'Card conservation error.');
      return { ok: true, state: updated };
    }

    case 'START_NEXT_DEAL': {
      if (state.phase !== 'deal_scoring') {
        return fail('Cannot start the next deal right now.');
      }
      const next = dealCards(state, false);
      const check = verifyCardConservation(next);
      if (!check.ok) return fail(check.error ?? 'Card conservation error.');
      return { ok: true, state: next };
    }

    default:
      return fail('Unsupported action.');
  }
}

/**
 * Produces a strictly sanitized observation for a computer player.
 * Contains ONLY that bot's own cards and public table state.
 */
export function buildBotObservation(state: AuctionGameState, seat: SeatIndex): BotObservation {
  return {
    phase: state.phase,
    seat,
    dealer: state.dealer,
    myHand: state.hands[seat].slice(),
    handCounts: [
      state.hands[0].length,
      state.hands[1].length,
      state.hands[2].length,
      state.hands[3].length,
    ],
    rules: state.rules,
    difficulty: state.difficulty,
    scores: [state.scores[0], state.scores[1]],
    dealNumber: state.dealNumber,
    biddingHistory: state.biddingHistory.slice(),
    passedSeats: state.passedSeats.slice(),
    standingBid: state.standingBid,
    standingBidder: state.standingBidder,
    mineChallengeSeat: state.mineChallengeSeat,
    bidder: state.bidder,
    bidAmount: state.bidAmount,
    trump: state.trump,
    kittyCount: state.kitty.length,
    stockCount: state.stock.length,
    discardCount: state.discards.length,
    handNumber: state.handNumber,
    currentHandPlays: state.currentHandPlays.slice(),
    completedHands: state.completedHands.slice(),
    lastHand: state.lastHand,
    highestTrumpPlayed: state.highestTrumpPlayed,
  };
}

export function isValidSavedGameState(value: unknown): value is AuctionGameState {
  if (!value || typeof value !== 'object') return false;
  const s = value as Partial<AuctionGameState>;
  if (s.version !== 1) return false;
  if (!s.rules || typeof s.rules !== 'object') return false;
  if (!Array.isArray(s.scores) || s.scores.length !== 2) return false;
  if (!Array.isArray(s.hands) || s.hands.length !== 4) return false;
  if (!Array.isArray(s.playerNames) || s.playerNames.length !== 4) return false;
  if (typeof s.phase !== 'string') return false;
  if (s.phase !== 'setup') {
    const check = verifyCardConservation(s as AuctionGameState);
    if (!check.ok) return false;
  }
  return true;
}
