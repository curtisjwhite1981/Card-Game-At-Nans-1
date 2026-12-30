export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';

export type Rank =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K';

export interface PlayingCard {
  readonly id: string;
  readonly suit: Suit;
  readonly rank: Rank;
}

export const SUIT_ORDER: readonly Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

export const SUIT_META: Record<
  Suit,
  { symbol: string; name: string; plural: string; isRed: boolean }
> = {
  spades: { symbol: '♠', name: 'spade', plural: 'Spades', isRed: false },
  hearts: { symbol: '♥', name: 'heart', plural: 'Hearts', isRed: true },
  diamonds: { symbol: '♦', name: 'diamond', plural: 'Diamonds', isRed: true },
  clubs: { symbol: '♣', name: 'club', plural: 'Clubs', isRed: false },
};

export const RANK_NAMES: Record<Rank, string> = {
  A: 'Ace',
  '2': 'Two',
  '3': 'Three',
  '4': 'Four',
  '5': 'Five',
  '6': 'Six',
  '7': 'Seven',
  '8': 'Eight',
  '9': 'Nine',
  '10': 'Ten',
  J: 'Jack',
  Q: 'Queen',
  K: 'King',
};

export function cardLabel(card: PlayingCard): string {
  return `${card.rank}${SUIT_META[card.suit].symbol}`;
}

export function cardAccessibleName(card: PlayingCard): string {
  return `${RANK_NAMES[card.rank]} of ${SUIT_META[card.suit].plural}`;
}

export type GameId =
  | 'auction-120s'
  | 'bitch'
  | 'crazy-8s'
  | 'crazy-8-countdowns'
  | 'scat'
  | '45s';

export interface GameRegistryEntry {
  readonly id: GameId;
  readonly order: number;
  readonly name: string;
  readonly shortDescription: string;
  readonly status: 'playable' | 'collecting-rules';
  readonly deckSizeLabel: string;
  readonly playersLabel: string;
  readonly accentSuit: Suit;
  readonly rulePrompts: readonly string[];
}
