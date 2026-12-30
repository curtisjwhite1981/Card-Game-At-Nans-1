import { PlayingCard, Suit } from '../types';

/**
 * Seat indices clockwise around the kitchen table:
 * 0 = South (Human in solo vs bots), 1 = West, 2 = North (South's partner), 3 = East
 */
export type SeatIndex = 0 | 1 | 2 | 3;

export type TeamIndex = 0 | 1; // 0 = South & North, 1 = West & East

export const SEAT_LABELS: Record<SeatIndex, string> = {
  0: 'South',
  1: 'West',
  2: 'North',
  3: 'East',
};

export function teamOfSeat(seat: SeatIndex): TeamIndex {
  return seat % 2 === 0 ? 0 : 1;
}

export function partnerOfSeat(seat: SeatIndex): SeatIndex {
  return ((seat + 2) % 4) as SeatIndex;
}

export function nextSeat(seat: SeatIndex): SeatIndex {
  return ((seat + 1) % 4) as SeatIndex;
}

export type StockShortagePolicy =
  | 'unselected'
  | 'cap_4'
  | 'recycle_after_draw'
  | 'no_recycle_remaining';

export type KittySize = 0 | 3 | 4;

export type AllPassPolicy = 'redeal_same_dealer' | 'dealer_forced_15';

export type OpeningLeadPolicy = 'left_of_bidder' | 'bidder';

export type PlainFollowPolicy = 'follow_or_trump' | 'any_card';

export type RenegingPolicy = 'top_three' | 'five_and_jack' | 'five_only' | 'none';

export type NoTrumpBonusPolicy = 'no_bonus_25' | 'last_hand_winner_30';

export type BotDifficulty = 'easy' | 'standard' | 'thoughtful';

export type PlayMode = 'solo_vs_bots' | 'pass_and_play';

export interface AuctionHouseRules {
  kittySize: KittySize;
  permittedBids: readonly number[];
  allowDealerMine: boolean;
  allPassPolicy: AllPassPolicy;
  trumpBeforeKitty: boolean;
  maxDiscardsPerPlayer: number; // 0..5
  bidderDrawsAfterKitty: boolean;
  stockShortagePolicy: StockShortagePolicy;
  openingLeadPolicy: OpeningLeadPolicy;
  requireTrumpLeadOn30: boolean;
  plainAcesHigh: boolean;
  plainFollowPolicy: PlainFollowPolicy;
  renegingPolicy: RenegingPolicy;
  thirtyForSixty: boolean;
  noTrumpBonusPolicy: NoTrumpBonusPolicy;
  targetScore: number;
  endgameLockThreshold: number | null; // e.g. 100, or null to disable
  endgameMinBid: number | null; // e.g. 20, or null to disable
  minBidBase: 15 | 20;
}

export const DEFAULT_HOUSE_RULES: AuctionHouseRules = {
  kittySize: 4,
  permittedBids: [15, 20, 25, 30],
  allowDealerMine: true,
  allPassPolicy: 'redeal_same_dealer',
  trumpBeforeKitty: true,
  maxDiscardsPerPlayer: 5,
  bidderDrawsAfterKitty: true,
  stockShortagePolicy: 'unselected', // Mandatory explicit choice before digital deal
  openingLeadPolicy: 'left_of_bidder',
  requireTrumpLeadOn30: false,
  plainAcesHigh: true,
  plainFollowPolicy: 'follow_or_trump',
  renegingPolicy: 'top_three',
  thirtyForSixty: true,
  noTrumpBonusPolicy: 'no_bonus_25',
  targetScore: 120,
  endgameLockThreshold: 100,
  endgameMinBid: 20,
  minBidBase: 15,
};

export interface StockPolicyMeta {
  readonly id: Exclude<StockShortagePolicy, 'unselected'>;
  readonly label: string;
  readonly shortLabel: string;
  readonly summary: string;
  readonly detail: string;
}

export const STOCK_POLICY_OPTIONS: readonly StockPolicyMeta[] = [
  {
    id: 'cap_4',
    label: 'Cap discards at 4 cards per player',
    shortLabel: 'Cap at 4',
    summary: 'Every player can exchange up to 4 cards (4 × 4 = 16 max).',
    detail:
      'With a 4-card kitty and 40-card deck, 16 stock cards are always enough. No thrown cards are ever recycled.',
  },
  {
    id: 'recycle_after_draw',
    label: 'Shuffle eligible discards back in when stock runs dry',
    shortLabel: 'Recycle discards',
    summary: 'Players may exchange up to 5 cards; if stock empties, earlier discards reshuffle in.',
    detail:
      'Kitty discards and thrown cards from completed earlier draw turns become eligible for reshuffling if needed. The 12 removed low cards never return, and no card is duplicated.',
  },
  {
    id: 'no_recycle_remaining',
    label: 'Draw up to remaining stock without reshuffling',
    shortLabel: 'No reshuffle',
    summary: 'Players may exchange up to 5 cards while stock lasts, limited to cards left on their turn.',
    detail:
      'Each player sees the exact number of cards remaining in the stock before confirming their discard. Stock never reshuffles.',
  },
];

export type AuctionPhase =
  | 'setup'
  | 'dealing'
  | 'bidding'
  | 'trump_selection'
  | 'kitty_selection'
  | 'discard_draw'
  | 'playing'
  | 'hand_collection'
  | 'deal_scoring'
  | 'game_over';

export type BidCall =
  | { kind: 'pass' }
  | { kind: 'bid'; amount: number }
  | { kind: 'mine'; amount: number };

export interface BidRecord {
  seat: SeatIndex;
  call: BidCall;
  note?: string;
}

export interface PlayedCard {
  seat: SeatIndex;
  card: PlayingCard;
}

export interface CompletedHand {
  handNumber: number; // 1..5
  leadSeat: SeatIndex;
  plays: PlayedCard[];
  winnerSeat: SeatIndex;
  winningCard: PlayingCard;
  points: 5;
}

export interface DealSummary {
  dealNumber: number;
  dealer: SeatIndex;
  bidder: SeatIndex;
  biddingTeam: TeamIndex;
  bid: number;
  trump: Suit;
  allPassed?: boolean;
  handsWon: [number, number];
  handPoints: [number, number];
  highestTrumpCard: PlayingCard | null;
  highestTrumpSeat: SeatIndex | null;
  bonusTeam: TeamIndex | null;
  bonusPoints: number;
  dealTotalPoints: number;
  capturedPoints: [number, number];
  bidMade: boolean;
  thirtyForSixtyApplied: boolean;
  lockBlockedTeam: TeamIndex | null;
  startingScores: [number, number];
  scoreChanges: [number, number];
  endingScores: [number, number];
  winningTeam: TeamIndex | null;
}

export interface AuctionGameState {
  version: 1;
  id: string;
  createdAt: string;
  updatedAt: string;
  rules: AuctionHouseRules;
  mode: PlayMode;
  difficulty: BotDifficulty;
  playerNames: [string, string, string, string];
  teamNames: [string, string];
  seed: number;
  rngState: number;
  phase: AuctionPhase;
  dealNumber: number;
  dealer: SeatIndex;
  scores: [number, number];
  hands: [PlayingCard[], PlayingCard[], PlayingCard[], PlayingCard[]];
  kitty: PlayingCard[];
  kittyPickedUp: boolean;
  stock: PlayingCard[];
  discards: PlayingCard[]; // Completed discards eligible for recycling (excludes active turn's cards until finished)
  turnSeat: SeatIndex;
  // Bidding state
  biddingHistory: BidRecord[];
  passedSeats: SeatIndex[];
  standingBid: number | null;
  standingBidder: SeatIndex | null;
  mineChallengeSeat: SeatIndex | null; // Displaced bidder who may raise or pass after dealer's "mine"
  dealerRepliedMineAt: number | null;
  // Deal play state
  bidder: SeatIndex | null;
  bidAmount: number | null;
  trump: Suit | null;
  drawOrder: SeatIndex[];
  drawStep: number; // 0..3
  recycledCount: number;
  handNumber: number; // 1..5
  currentLeadSeat: SeatIndex | null;
  currentHandPlays: PlayedCard[];
  completedHands: CompletedHand[];
  lastHand: CompletedHand | null;
  // Tracking cards played in deal for highest trump bonus
  highestTrumpPlayed: { card: PlayingCard; seat: SeatIndex } | null;
  // Summary & history
  currentDealSummary: DealSummary | null;
  dealHistory: DealSummary[];
  winnerTeam: TeamIndex | null;
  statusMessage: string;
  passAndPlayReady: boolean;
}

export type AuctionAction =
  | { type: 'START_DEAL' }
  | { type: 'BID'; seat: SeatIndex; call: BidCall }
  | { type: 'SELECT_TRUMP'; seat: SeatIndex; suit: Suit }
  | { type: 'DISCARD_KITTY'; seat: SeatIndex; cardIds: string[] }
  | { type: 'DISCARD_DRAW'; seat: SeatIndex; cardIds: string[] }
  | { type: 'PLAY_CARD'; seat: SeatIndex; cardId: string }
  | { type: 'COLLECT_HAND' }
  | { type: 'START_NEXT_DEAL' }
  | { type: 'ACKNOWLEDGE_PASS_COVER' };

/**
 * Sanitized observation passed to computer players.
 * Bots receive ONLY their own cards and strictly public table information —
 * never opponents' hands, partner's hand, unseen kitty, or stock order.
 */
export interface BotObservation {
  phase: AuctionPhase;
  seat: SeatIndex;
  dealer: SeatIndex;
  myHand: readonly PlayingCard[];
  handCounts: readonly [number, number, number, number];
  rules: AuctionHouseRules;
  difficulty: BotDifficulty;
  scores: readonly [number, number];
  dealNumber: number;
  biddingHistory: readonly BidRecord[];
  passedSeats: readonly SeatIndex[];
  standingBid: number | null;
  standingBidder: SeatIndex | null;
  mineChallengeSeat: SeatIndex | null;
  bidder: SeatIndex | null;
  bidAmount: number | null;
  trump: Suit | null;
  kittyCount: number;
  stockCount: number;
  discardCount: number;
  handNumber: number;
  currentHandPlays: readonly PlayedCard[];
  completedHands: readonly CompletedHand[];
  lastHand: CompletedHand | null;
  highestTrumpPlayed: { card: PlayingCard; seat: SeatIndex } | null;
}

export interface ActionResult {
  ok: boolean;
  state: AuctionGameState;
  error?: string;
}
