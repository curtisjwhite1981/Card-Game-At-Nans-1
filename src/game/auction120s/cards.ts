import { PlayingCard, Rank, Suit } from '../types';

/**
 * Exact 12 cards excluded from Auction 120s (3 lowest in each suit).
 * Must stay excluded throughout the entire game, including any reshuffle.
 */
export const EXCLUDED_CARD_IDS: readonly string[] = [
  'hearts-2',
  'hearts-3',
  'hearts-4',
  'diamonds-2',
  'diamonds-3',
  'diamonds-4',
  'clubs-8',
  'clubs-9',
  'clubs-10',
  'spades-8',
  'spades-9',
  'spades-10',
];

const EXCLUDED_SET = new Set<string>(EXCLUDED_CARD_IDS);

const SUITS: readonly Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
const ALL_RANKS: readonly Rank[] = [
  'A',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
];

export function makeCardId(suit: Suit, rank: Rank): string {
  return `${suit}-${rank}`;
}

export function createAuctionDeck(): PlayingCard[] {
  const deck: PlayingCard[] = [];
  for (const suit of SUITS) {
    for (const rank of ALL_RANKS) {
      const id = makeCardId(suit, rank);
      if (!EXCLUDED_SET.has(id)) {
        deck.push({ id, suit, rank });
      }
    }
  }
  return deck;
}

export function isExcludedCard(card: PlayingCard): boolean {
  return EXCLUDED_SET.has(card.id);
}

export function isAceOfHearts(card: PlayingCard): boolean {
  return card.suit === 'hearts' && card.rank === 'A';
}

/**
 * Exact trump orderings, STRONGEST FIRST (index 0 = strongest).
 * A♥ is ALWAYS trump. Hearts trump has 10 cards; other suits have 11.
 */
export const TRUMP_ORDER_IDS: Record<Suit, readonly string[]> = {
  spades: [
    'spades-5',
    'spades-J',
    'hearts-A',
    'spades-A',
    'spades-K',
    'spades-Q',
    'spades-2',
    'spades-3',
    'spades-4',
    'spades-6',
    'spades-7',
  ],
  clubs: [
    'clubs-5',
    'clubs-J',
    'hearts-A',
    'clubs-A',
    'clubs-K',
    'clubs-Q',
    'clubs-2',
    'clubs-3',
    'clubs-4',
    'clubs-6',
    'clubs-7',
  ],
  diamonds: [
    'diamonds-5',
    'diamonds-J',
    'hearts-A',
    'diamonds-A',
    'diamonds-K',
    'diamonds-Q',
    'diamonds-10',
    'diamonds-9',
    'diamonds-8',
    'diamonds-7',
    'diamonds-6',
  ],
  hearts: [
    'hearts-5',
    'hearts-J',
    'hearts-A',
    'hearts-K',
    'hearts-Q',
    'hearts-10',
    'hearts-9',
    'hearts-8',
    'hearts-7',
    'hearts-6',
  ],
};

/**
 * Plain suit orders, STRONGEST FIRST, for both plain-ace presets.
 * Note: A♥ never appears in plain hearts because it is always trump.
 */
export const PLAIN_ORDER_ACES_HIGH: Record<Suit, readonly Rank[]> = {
  clubs: ['A', 'K', 'Q', 'J', '2', '3', '4', '5', '6', '7'],
  spades: ['A', 'K', 'Q', 'J', '2', '3', '4', '5', '6', '7'],
  diamonds: ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5'],
  hearts: ['K', 'Q', 'J', '10', '9', '8', '7', '6', '5'],
};

export const PLAIN_ORDER_ACES_LOW: Record<Suit, readonly Rank[]> = {
  clubs: ['K', 'Q', 'J', 'A', '2', '3', '4', '5', '6', '7'],
  spades: ['K', 'Q', 'J', 'A', '2', '3', '4', '5', '6', '7'],
  diamonds: ['K', 'Q', 'J', '10', '9', '8', '7', '6', '5', 'A'],
  hearts: ['K', 'Q', 'J', '10', '9', '8', '7', '6', '5'],
};

export function isTrumpCard(card: PlayingCard, trump: Suit): boolean {
  return card.suit === trump || isAceOfHearts(card);
}

/**
 * Returns the effective suit of a card given trump.
 * A♥ always belongs to trump (never plain hearts when another suit is trump).
 */
export function effectiveSuit(card: PlayingCard, trump: Suit): Suit {
  return isAceOfHearts(card) ? trump : card.suit;
}

/**
 * Returns 0-based strength index (0 = strongest) among trump cards, or -1 if not trump.
 */
export function trumpRankIndex(card: PlayingCard, trump: Suit): number {
  return TRUMP_ORDER_IDS[trump].indexOf(card.id);
}

/**
 * Returns 0-based strength index (0 = strongest) in a plain suit, or -1 if invalid.
 */
export function plainRankIndex(card: PlayingCard, plainAcesHigh: boolean): number {
  if (isAceOfHearts(card)) return -1;
  const order = plainAcesHigh
    ? PLAIN_ORDER_ACES_HIGH[card.suit]
    : PLAIN_ORDER_ACES_LOW[card.suit];
  return order.indexOf(card.rank);
}

/**
 * Compares two cards given trump and original led suit.
 * Returns positive if `a` beats `b`, negative if `b` beats `a`, 0 if unrelated equal non-winning.
 */
export function compareCardsInHand(
  a: PlayingCard,
  b: PlayingCard,
  trump: Suit,
  ledSuit: Suit,
  plainAcesHigh: boolean
): number {
  const aTrump = isTrumpCard(a, trump);
  const bTrump = isTrumpCard(b, trump);

  if (aTrump && !bTrump) return 1;
  if (!aTrump && bTrump) return -1;
  if (aTrump && bTrump) {
    // Smaller index = stronger trump
    return trumpRankIndex(b, trump) - trumpRankIndex(a, trump);
  }

  const aFollows = effectiveSuit(a, trump) === ledSuit;
  const bFollows = effectiveSuit(b, trump) === ledSuit;
  if (aFollows && !bFollows) return 1;
  if (!aFollows && bFollows) return -1;
  if (aFollows && bFollows) {
    return plainRankIndex(b, plainAcesHigh) - plainRankIndex(a, plainAcesHigh);
  }
  return 0;
}

/**
 * Compares two trump cards directly; returns positive if `a` is stronger than `b`.
 */
export function compareTrumps(a: PlayingCard, b: PlayingCard, trump: Suit): number {
  return trumpRankIndex(b, trump) - trumpRankIndex(a, trump);
}

/**
 * Sorts a player's hand nicely for reading: trumps first (strongest to weakest),
 * then plain suits grouped and sorted strongest to weakest.
 */
export function sortHandForDisplay(
  cards: readonly PlayingCard[],
  trump: Suit | null,
  plainAcesHigh: boolean
): PlayingCard[] {
  const suitOrder: Record<Suit, number> = { spades: 0, hearts: 1, diamonds: 2, clubs: 3 };
  return cards.slice().sort((a, b) => {
    if (trump) {
      const aT = isTrumpCard(a, trump);
      const bT = isTrumpCard(b, trump);
      if (aT && !bT) return -1;
      if (!aT && bT) return 1;
      if (aT && bT) return trumpRankIndex(a, trump) - trumpRankIndex(b, trump);
    }
    const sDiff = suitOrder[a.suit] - suitOrder[b.suit];
    if (sDiff !== 0) return sDiff;
    const ra = plainRankIndex(a, plainAcesHigh);
    const rb = plainRankIndex(b, plainAcesHigh);
    if (ra === -1) return -1;
    if (rb === -1) return 1;
    return ra - rb;
  });
}
