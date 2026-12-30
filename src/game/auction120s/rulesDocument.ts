export interface RuleEntry {
  readonly number: string;
  readonly heading: string;
  readonly text: string;
  readonly status?: 'confirmed' | 'selected' | 'proposed' | 'to_confirm';
}

export interface RuleSection {
  readonly id: string;
  readonly title: string;
  readonly rules: readonly RuleEntry[];
}

export const AUCTION_RULES_META = {
  title: 'Auction 120s',
  subtitle: 'Comprehensive numbered rules and house-rule options',
  revision: 'Rev 03 · 29 December 2026',
  intro:
    'Terminology follows your table: each round of four played cards is a hand; the full five-hand sequence is a deal. The dealer says “mine” to match a bid. Use a 40-card deck with the three lowest cards in each suit removed before play. Other rule choices remain provisional.',
};

/**
 * All 13 required sections following the Rev 03 rule snapshot.
 */
export const AUCTION_RULE_SECTIONS: readonly RuleSection[] = [
  {
    id: 'overview',
    title: 'OVERVIEW',
    rules: [
      {
        number: '1.1',
        heading: 'Status and scope',
        status: 'confirmed',
        text: 'These rules cover four-player Newfoundland Auction 120s. The terms “hand,” dealer’s “mine,” and the 40-card deck are confirmed for your table. Other selected options and proposed procedures remain for review.',
      },
      {
        number: '1.2',
        heading: 'Names',
        text: 'Auction 120s belongs to the Auction Forty-Fives family. The target of 120 distinguishes it from related games played to 25, 45, or 110. [S1]',
      },
      {
        number: '1.3',
        heading: 'Players and seating',
        text: 'Four people form two fixed partnerships. Partners sit opposite; opponents alternate around the table.',
      },
      {
        number: '1.4',
        heading: 'Deck and score',
        status: 'confirmed',
        text: 'Use 40 cards without jokers. Before the game, remove the three lowest cards from each suit: 2♥, 3♥, 4♥; 2♦, 3♦, 4♦; 8♣, 9♣, 10♣; and 8♠, 9♠, 10♠. These removals follow the card rankings below and leave ten cards in each suit. Keep the 12 removed cards out for the entire game. Start each partnership’s score at zero.',
      },
      {
        number: '1.5',
        heading: 'Goal',
        text: 'Win hands, meet your partnership’s bids, and reach at least 120 under the endgame rules below. Exceeding 120 is allowed; an exact finish is unnecessary.',
      },
      {
        number: '1.6',
        heading: 'Vocabulary',
        status: 'confirmed',
        text: 'A hand is one round in which each player plays one card. A deal includes the bidding, replacement cards, and five hands. “Your cards” means the cards you are holding. The kitty is the bidder’s extra cards; the stock is the undealt pack.',
      },
      {
        number: '1.7',
        heading: 'Other player counts',
        text: 'Two-player, cut-throat, and six-player versions exist, but need separate seating, draw, and scoring rules. Do not apply this four-player procedure unchanged.',
      },
    ],
  },
  {
    id: 'dealing',
    title: 'DEALING',
    rules: [
      {
        number: '2.1',
        heading: 'Preparation',
        status: 'proposed',
        text: 'Choose the first dealer by agreement or a random draw. The dealer shuffles; the player on the right cuts. Subsequent deals move clockwise.',
      },
      {
        number: '2.2',
        heading: 'Initial deal',
        status: 'selected',
        text: 'Give everyone five cards in packets of three, then two. Deal a separate four-card kitty face down. Keep the remaining 16 cards as stock. The four-card kitty remains a proposed option. [S2]',
      },
      {
        number: '2.3',
        heading: 'Hidden information',
        text: 'Keep hands, kitty, stock, and discards concealed. Nobody may inspect the kitty before the successful bidder reaches the permitted pickup stage.',
      },
    ],
  },
  {
    id: 'bidding',
    title: 'BIDDING',
    rules: [
      {
        number: '3.1',
        heading: 'Bidding order',
        text: 'Start with the player on the dealer’s left and continue clockwise. Bid a number or pass; do not announce the proposed trump suit during the auction.',
      },
      {
        number: '3.2',
        heading: 'Permitted bids',
        status: 'selected',
        text: 'Bid 15, 20, 25, or 30. A bid promises partnership points, not points that the bidder must earn alone.',
      },
      {
        number: '3.3',
        heading: 'Raising',
        status: 'proposed',
        text: 'Normally exceed the standing bid. Passing withdraws you from that auction under this proposed procedure.',
      },
      {
        number: '3.4',
        heading: 'Dealer’s “mine”',
        status: 'confirmed',
        text: 'On the dealer’s turn, the dealer may bid a higher number, pass, or say “mine” to take the standing bid at the same value. The displaced bidder may raise or pass. The dealer may say “mine” again at the higher value or pass. Saying “mine” to 30 ends the auction.',
      },
      {
        number: '3.5',
        heading: '“Mine” example',
        text: 'You bid 20; the dealer says “mine.” You may raise to 25 or pass. If you raise, the dealer may say “mine” at 25 or let you have the bid.',
      },
      {
        number: '3.6',
        heading: 'All-pass deal',
        status: 'proposed',
        text: 'If everybody passes, cancel the deal without scoring. The same dealer reshuffles and deals again.',
      },
      {
        number: '3.7',
        heading: 'High bids and card ownership',
        status: 'selected',
        text: 'No particular card is required to bid. The rule requiring a 5 for a bid of 25 or 30 is an optional restriction, not part of this baseline.',
      },
    ],
  },
  {
    id: 'pre-play',
    title: 'PRE PLAY',
    rules: [
      {
        number: '4.1',
        heading: 'Naming trump',
        status: 'selected',
        text: 'The successful bidder names hearts, diamonds, clubs, or spades before seeing the kitty. That suit stays trump throughout the deal.',
      },
      {
        number: '4.2',
        heading: 'Kitty pickup',
        status: 'proposed',
        text: 'Add the four kitty cards to the bidder’s five. Reduce the nine cards to five by discarding four face down; then use the normal discard-and-draw stage if desired.',
      },
      {
        number: '4.3',
        heading: 'Drawing',
        text: 'Beginning left of the dealer, each player may discard zero through five cards. Restore each player to five cards from the stock. The bidder participates too. [S3]',
      },
      {
        number: '4.4',
        heading: 'Replacement order',
        status: 'proposed',
        text: 'Finish each player’s replacement before moving clockwise. Deal replacement cards in packets of no more than three.',
      },
      {
        number: '4.5',
        heading: 'Replacement-stock limit',
        status: 'to_confirm',
        text: 'The 40-card deck leaves 16 stock cards after four players receive five cards and a four-card kitty is set aside. Allowing everyone to throw all five could require 20 replacements. You must choose before starting a digital deal whether to cap discards at 4, shuffle eligible thrown cards back in when needed, or cap each player’s draw to remaining stock. Keep the 12 removed low cards out of play.',
      },
      {
        number: '4.6',
        heading: 'Card-count check',
        text: 'Before the opening lead, each player must have five cards. No cards remain available from the kitty once the bidder’s selection is complete.',
      },
    ],
  },
  {
    id: 'card-rankings',
    title: 'CARD RANKINGS',
    rules: [
      {
        number: '5.1',
        heading: 'Trump ranking',
        text: 'The five of trump ranks first, the jack of trump second, and A♥ third. Any trump defeats every non-trump. [S4]',
      },
      {
        number: '5.2',
        heading: 'Ace of hearts',
        status: 'confirmed',
        text: 'A♥ always belongs to trump for play and following suit. When another suit is trump, it does not count as a heart. Hearts as trump contain 10 cards; other trump suits contain 11.',
      },
      {
        number: '5.3',
        heading: 'Spades trump, strongest first',
        text: '5♠, J♠, A♥, A♠, K♠, Q♠, 2♠, 3♠, 4♠, 6♠, 7♠.',
      },
      {
        number: '5.4',
        heading: 'Clubs trump, strongest first',
        text: '5♣, J♣, A♥, A♣, K♣, Q♣, 2♣, 3♣, 4♣, 6♣, 7♣.',
      },
      {
        number: '5.5',
        heading: 'Diamonds trump, strongest first',
        text: '5♦, J♦, A♥, A♦, K♦, Q♦, 10♦, 9♦, 8♦, 7♦, 6♦.',
      },
      {
        number: '5.6',
        heading: 'Hearts trump, strongest first',
        text: '5♥, J♥, A♥, K♥, Q♥, 10♥, 9♥, 8♥, 7♥, 6♥.',
      },
      {
        number: '5.7',
        heading: 'Plain-suit aces',
        status: 'selected',
        text: 'Use aces high outside trump, except A♥ remains trump. Other published rules treat non-trump aces as ones. Do not mix the two systems.',
      },
      {
        number: '5.8',
        heading: 'Plain suit orders (aces high)',
        text: 'Clubs: A♣, K♣, Q♣, J♣, 2♣, 3♣, 4♣, 5♣, 6♣, 7♣. Spades: A♠, K♠, Q♠, J♠, 2♠, 3♠, 4♠, 5♠, 6♠, 7♠. Diamonds: A♦, K♦, Q♦, J♦, 10♦, 9♦, 8♦, 7♦, 6♦, 5♦. Hearts: K♥, Q♥, J♥, 10♥, 9♥, 8♥, 7♥, 6♥, 5♥.',
      },
      {
        number: '5.9',
        heading: 'Rank reminder',
        text: 'Among number cards, higher red cards win and lower black cards win. The trump 5 is already at the top, so it never appears again among the low trumps.',
      },
    ],
  },
  {
    id: 'playing',
    title: 'PLAYING',
    rules: [
      {
        number: '6.1',
        heading: 'Opening lead',
        status: 'selected',
        text: 'The player on the successful bidder’s left leads first. Thereafter, each hand’s winner leads the next. [S5]',
      },
      {
        number: '6.2',
        heading: 'Turn order',
        text: 'Play clockwise, one card each. Complete all five hands before settling the bid and checking the game result.',
      },
      {
        number: '6.3',
        heading: 'Winning a hand',
        text: 'Highest trump wins if any trump appears. Otherwise, highest card of the suit originally led wins. An unrelated plain suit cannot win.',
      },
      {
        number: '6.4',
        heading: 'Plain-suit lead',
        status: 'selected',
        text: 'Follow the suit led or play trump. Trumping is permitted even when you hold the led suit. If you have neither the led suit nor trump, play anything.',
      },
      {
        number: '6.5',
        heading: 'Void in a plain suit',
        text: 'If you have no card of the led plain suit, you may discard another plain card instead of trumping. Trumping is optional.',
      },
      {
        number: '6.6',
        heading: 'Trump lead',
        text: 'Play a trump if you hold one, subject to the legal reneging privilege below. If no trump is required, play any plain card.',
      },
      {
        number: '6.7',
        heading: 'No compulsory overtrump',
        text: 'When required to play trump, choose any trump. You need not beat the current winner or your partner.',
      },
      {
        number: '6.8',
        heading: 'Played card and hand review',
        status: 'proposed',
        text: 'An intentionally exposed card in your turn is committed. Collect completed hands face down; review only the most recent hand before the next lead.',
      },
    ],
  },
  {
    id: 'reneging',
    title: 'RENEGING',
    rules: [
      {
        number: '7.1',
        heading: 'Legal reneging',
        text: 'The top three trumps may be withheld against a lower trump lead, provided you hold no other trump that obliges you to follow. This privilege differs from illegally failing to follow. [S6]',
      },
      {
        number: '7.2',
        heading: 'The 5’s privilege',
        text: 'You may withhold the trump 5 against any trump lead when all your other trumps, if any, are also privileged against that lead.',
      },
      {
        number: '7.3',
        heading: 'The jack’s privilege',
        text: 'You may withhold the trump jack against a lower trump lead, but a trump 5 lead removes that privilege.',
      },
      {
        number: '7.4',
        heading: 'A♥ privilege',
        text: 'You may withhold A♥ against a lower trump lead, but not against a lead of the trump 5 or jack.',
      },
      {
        number: '7.5',
        heading: 'Ordinary trump present',
        text: 'Holding a protected top trump does not excuse following when you also hold an ordinary trump. You must play a trump, although you may choose the protected one.',
      },
      {
        number: '7.6',
        heading: 'Which card matters',
        text: 'Reneging is determined by the original lead, not a higher trump added later. A later 5 does not remove a privilege established by a low trump lead.',
      },
      {
        number: '7.7',
        heading: 'Reneging example',
        text: 'Spades are trump. Holding only J♠ as trump, you may discard a club on a 7♠ lead. On a 5♠ lead, you must play J♠.',
      },
      {
        number: '7.8',
        heading: 'Second example',
        text: 'Holding 5♠ and A♠ on a 7♠ lead, you must play a trump because A♠ is unprotected. Either trump is legal.',
      },
    ],
  },
  {
    id: 'counting',
    title: 'COUNTING',
    rules: [
      {
        number: '8.1',
        heading: 'Hand points',
        text: 'Each hand earns five points. Award another five to the partnership playing the highest trump actually played during the deal. Normally 30 points are available per deal. [S7]',
      },
      {
        number: '8.2',
        heading: 'Absent top cards',
        text: 'The bonus is not reserved for the 5. If it never appears, the next-highest trump actually played earns the bonus.',
      },
      {
        number: '8.3',
        heading: 'No-trump-played exception',
        status: 'selected',
        text: 'If no trump is played anywhere in the five hands, award no bonus: only 25 points exist for the deal. Some implementations use a different fallback; agree before play.',
      },
      {
        number: '8.4',
        heading: 'Making the bid',
        text: 'If the bidder’s partnership earns at least its bid, add all points it earned, rather than merely the bid.',
      },
      {
        number: '8.5',
        heading: 'Missing the bid',
        text: 'Subtract the bid from the bidder’s partnership score. Add none of its captured points. Negative scores are allowed.',
      },
      {
        number: '8.6',
        heading: 'Opponents’ points',
        text: 'Add what the non-bidding partnership earned, unless the endgame scoring restriction below applies.',
      },
      {
        number: '8.7',
        heading: 'Scoring example',
        text: 'Bid 20 and earn 25: add 25; opponents add five. Bid 25 and earn 20: subtract 25; opponents add ten.',
      },
      {
        number: '8.8',
        heading: '30 for 60',
        status: 'selected',
        text: 'A bid of 30 requires all five hands. Success adds 60; failure subtracts 30. It is not a separate raise above 30. [S8]',
      },
      {
        number: '8.9',
        heading: 'Unbid sweep',
        text: 'Winning all five hands on a lower bid scores the normal deal total, not 60.',
      },
    ],
  },
  {
    id: 'recording-score',
    title: 'RECORDING SCORE',
    rules: [
      {
        number: '9.1',
        heading: 'Scorekeeping',
        status: 'proposed',
        text: 'Record starting scores, bidder, bid, trump, points captured, bonus, any set, and finishing scores. Both partnerships verify the entry before the next deal.',
      },
    ],
  },
  {
    id: 'winning-the-game',
    title: 'WINNING THE GAME',
    rules: [
      {
        number: '10.1',
        heading: 'Near-game restriction',
        status: 'selected',
        text: 'A partnership starting a deal at 100 or more may score positively only by winning the auction and making its bid. Defensive hands still prevent the opponents from making theirs.',
      },
      {
        number: '10.2',
        heading: 'Endgame minimum',
        status: 'selected',
        text: 'At 100 or more, the minimum permitted bid is 20. You may still pass. A failed bid reduces your score normally.',
      },
      {
        number: '10.3',
        heading: 'Winning',
        text: 'After settling the deal, a partnership with at least 120 wins if eligible under the endgame restriction. If both sides qualify simultaneously under a chosen alternative, give priority to the successful bidding side.',
      },
    ],
  },
  {
    id: 'options',
    title: 'OPTIONS',
    rules: [
      {
        number: '11.1',
        heading: 'Kitty size and timing',
        text: 'Use a three-card kitty, four-card kitty, exposed teaser, or no kitty. Specify when the kitty is dealt and whether trump is called before inspection. [S9]',
      },
      {
        number: '11.2',
        heading: 'Opening lead variants',
        text: 'Let the bidder lead first instead of the player to the bidder’s left. Some tables require a trump opening on a bid of 30.',
      },
      {
        number: '11.3',
        heading: 'Auction variants',
        text: 'Set minimum bidding at 20; remove the dealer’s right to say “mine”; or force the dealer to bid 15 after everyone passes. These are separate choices.',
      },
      {
        number: '11.4',
        heading: 'Discard and stock shortage',
        status: 'to_confirm',
        text: 'Limit discards to four, allow all five, or impose another limit. Define whether the bidder can draw again after selecting from the kitty. With the 40-card deck, specify what happens if the 16-card stock runs out.',
      },
      {
        number: '11.5',
        heading: 'Plain-suit following',
        text: 'Allow any card on a plain-suit lead, instead of requiring the led suit or trump. This substantially changes legal play.',
      },
      {
        number: '11.6',
        heading: 'Plain aces as ones',
        text: 'In the 40-card deck, diamonds rank K, Q, J, 10, 9, 8, 7, 6, 5, A; clubs/spades rank K, Q, J, A, 2, 3, 4, 5, 6, 7. The trump rankings and the cards removed before the game remain unchanged.',
      },
      {
        number: '11.7',
        heading: 'Reneging scope',
        text: 'Allow reneging for all top three, only 5 and jack, only the 5, or none. Confirm A♥ treatment explicitly.',
      },
      {
        number: '11.8',
        heading: '30 for 60 and endgame lock',
        text: 'Remove 30 for 60; adjust the scoring lock threshold (90, 100, 105, or disabled). Do not add special below-zero bids without agreement.',
      },
      {
        number: '11.9',
        heading: 'Table-rule checklist',
        text: 'Confirm kitty; minimum bid; dealer’s “mine”; all-pass procedure; trump-call timing; discard limit and replacement-stock shortage; opening leader; plain-ace ranking; following plain suits; reneging; bonus fallback; 30 for 60; endgame; penalties.',
      },
      {
        number: '11.10',
        heading: 'Baseline recap',
        text: 'Four players; 40-card deck with lowest three cards of each suit removed; four-card concealed kitty; bids 15–30; dealer may say “mine”; trump before kitty; discard up to five subject to the replacement-stock rule; left of bidder leads; plain aces high; follow plain suit or trump; three privileged trumps; 30 for 60; scoring lock and minimum 20 from 100.',
      },
    ],
  },
  {
    id: 'errors-conduct-disputes',
    title: 'ERRORS, CONDUCT AND DISPUTES',
    rules: [
      {
        number: '12.1',
        heading: 'Misdeal',
        status: 'proposed',
        text: 'Before bidding, a wrong initial card count, accidental face-up deal, or broken dealing sequence voids the deal. The same dealer redeals without scoring.',
      },
      {
        number: '12.2',
        heading: 'Wrong count after bidding',
        status: 'proposed',
        text: 'Stop before the opening lead. Give additional stock cards to a player with too few; have the right-hand opponent remove excess cards blindly from a player with too many.',
      },
      {
        number: '12.3',
        heading: 'Illegal play',
        status: 'proposed',
        text: 'Correct an error immediately if no later player has acted. Otherwise stop, establish the facts, and apply an agreed penalty. Do not invent a penalty retrospectively.',
      },
      {
        number: '12.4',
        heading: 'Serious errors',
        status: 'to_confirm',
        text: 'Confirm consequences for an uncorrectable revoke, exposed high trump, wrong count discovered during play, or unauthorized kitty inspection. Published penalties vary; no universal penalty is asserted here.',
      },
      {
        number: '12.5',
        heading: 'Table conduct',
        status: 'proposed',
        text: 'No card signals, revealing hands, tactical instructions, or comments that disclose held cards. Ordinary legal bids and card choices may convey information naturally.',
      },
      {
        number: '12.6',
        heading: 'Disputes',
        status: 'proposed',
        text: 'Pause before continuing. Apply the selected written option consistently; record any new agreement for later deals rather than silently changing the current rules.',
      },
    ],
  },
  {
    id: 'sources',
    title: 'SOURCES',
    rules: [
      {
        number: '13.1',
        heading: 'How sources are used',
        text: 'Sources describe different tables and related games. The baseline combines selected options, while proposed procedures are editorial recommendations. Your table’s terminology takes precedence. The 40-card deck and low-card removals reflect your table’s rule; published 52-card descriptions do not override it.',
      },
      { number: 'S1', heading: 'Pagat', text: 'Forty-Fives (game family).' },
      { number: 'S2', heading: 'Jord.ca', text: 'Atlantic Canadian rules and alternatives.' },
      { number: 'S3', heading: 'Play 120s', text: 'Newfoundland table rules.' },
      { number: 'S4', heading: 'NewfieCards', text: 'Full card rankings and table-specific rules.' },
      { number: 'S5', heading: 'Dave Barker', text: 'Auction Forty-Fives (archived; linked by Pagat).' },
      { number: 'S6', heading: 'Pagat', text: 'Twenty-Five (shared following and reneging mechanics).' },
      { number: 'S7', heading: 'Gambiter', text: 'Forty-fives (bonus and no-trump exception).' },
      { number: 'S8', heading: 'Jerry Dow', text: 'Merrimack Valley rules and variations (archived).' },
      { number: 'S9', heading: 'Auction 45s developer listing', text: 'Configurable regional options.' },
    ],
  },
];
