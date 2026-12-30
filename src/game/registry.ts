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
      'Waiting on the family’s rule sheet before we build the table. Do not assume it follows standard Hearts.',
    status: 'collecting-rules',
    deckSizeLabel: 'To be confirmed',
    playersLabel: 'To be confirmed',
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
      'Waiting on Nan’s house rules for eights, pickups, skips, reverses, and scoring.',
    status: 'collecting-rules',
    deckSizeLabel: 'To be confirmed',
    playersLabel: 'To be confirmed',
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
      'Waiting on the family’s countdown sequence, wild-card progression, and round rules.',
    status: 'collecting-rules',
    deckSizeLabel: 'To be confirmed',
    playersLabel: 'To be confirmed',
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
      'Waiting on the family’s knock rules, scoring, lives, and 31 / three-of-a-kind rules.',
    status: 'collecting-rules',
    deckSizeLabel: 'To be confirmed',
    playersLabel: 'To be confirmed',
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
      'Waiting on how your table distinguishes 45s from Auction 120s (deck, bidding, kitty, and points).',
    status: 'collecting-rules',
    deckSizeLabel: 'To be confirmed',
    playersLabel: 'To be confirmed',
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
