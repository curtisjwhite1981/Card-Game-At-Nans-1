import { GameId, GameRegistryEntry } from './types';

/**
 * Registry of all six games at Nan's table, in the exact required display order.
 * No private Drive identifiers are included here.
 */
export const GAME_REGISTRY: readonly GameRegistryEntry[] = [
  {
    id: 'auction-120s',
    order: 1,
    name: 'Auction 120s',
    shortDescription:
      'Four-player partnership bidding with a 40-card deck, dealer’s “mine”, trump play, and a target of 120.',
    status: 'playable',
    deckSizeLabel: '40 cards',
    playersLabel: '4 players (2 teams)',
    accentSuit: 'spades',
    rulePrompts: [
      'Confirm the replacement-stock shortage rule before starting a digital deal.',
      'Confirm whether the kitty stays at four cards and whether trump is named before seeing it.',
      'Confirm serious-error penalties (uncorrectable revoke, exposed high trump, wrong count during play).',
    ],
  },
  {
    id: 'bitch',
    order: 2,
    name: 'Bitch',
    shortDescription:
      'Meld matching cards, collect the Queen of Spades and race to 2,000 points.',
    status: 'playable',
    deckSizeLabel: '108 cards',
    playersLabel: '4 players',
    accentSuit: 'hearts',
    rulePrompts: [
      'How many players and which deck size (52 cards, trimmed deck, or jokers)?',
      'What is the core objective — avoiding cards, winning hands, or shedding cards?',
      'Which specific card or cards carry the special penalty or point value?',
      'How does scoring work, what ends the game, and are there passing or doubling rules?',
    ],
  },
  {
    id: 'crazy-8s',
    order: 3,
    name: 'Crazy 8s',
    shortDescription:
      'Match suit or rank, call your wild eights and keep your penalty score low.',
    status: 'playable',
    deckSizeLabel: '52 cards',
    playersLabel: '4 players',
    accentSuit: 'diamonds',
    rulePrompts: [
      'How many cards are dealt to each player, and is one deck or two used?',
      'Which cards have special actions (for example 2s, Jacks, Queens, Aces, or jokers)?',
      'Can penalty pickup cards be stacked or countered, and how many cards do you draw when stuck?',
      'How are leftover cards scored at the end of a round, and what score wins or ends the match?',
    ],
  },
  {
    id: 'crazy-8-countdowns',
    order: 4,
    name: 'Crazy 8 Countdowns',
    shortDescription:
      'Count down from eight to one with personal wild cards, stacking twos and jack skips.',
    status: 'playable',
    deckSizeLabel: '52 cards',
    playersLabel: '4 players',
    accentSuit: 'clubs',
    rulePrompts: [
      'What is the exact starting hand size and countdown sequence (for example 8 down to 1)?',
      'Does the wild rank match each player’s current hand size or stay the same for everyone?',
      'Do players drop down only when winning a round, or after every round?',
      'Which special action cards apply, and how is the final winner decided?',
    ],
  },
  {
    id: 'scat',
    order: 5,
    name: 'Scat',
    shortDescription:
      'Build the best three-card hand, knock or roll, and avoid five marks.',
    status: 'playable',
    deckSizeLabel: '52 cards',
    playersLabel: '4 players',
    accentSuit: 'hearts',
    rulePrompts: [
      'How many lives or chips (markers) does each player start with, and does losing one give a “free ride”?',
      'How does knocking work — must you wait until after the first round, and who gets one last turn?',
      'What counts as an instant winning hand (31, three of a kind — is it worth 30 or 30½)?',
      'When two players tie for lowest hand on a knock, who loses a life?',
    ],
  },
  {
    id: '45s',
    order: 6,
    name: '45s',
    shortDescription:
      'Partnership tricks with a 40-card deck, turned trump and a target of 45.',
    status: 'playable',
    deckSizeLabel: '40 cards',
    playersLabel: '4 players',
    accentSuit: 'spades',
    rulePrompts: [
      'Is this played with a full 52-card deck or the 40-card deck from Auction 120s?',
      'Is there bidding and a kitty, or a turned trump card (and can the dealer rob the pack)?',
      'Do all five hands count for 5 points plus a 5-point high-trump bonus, or is there a different total?',
      'How many players play (2, 4, or 6), and does the game end immediately at 45?',
    ],
  },
];

export function getGameById(id: GameId): GameRegistryEntry {
  return GAME_REGISTRY.find((g) => g.id === id) ?? GAME_REGISTRY[0];
}
