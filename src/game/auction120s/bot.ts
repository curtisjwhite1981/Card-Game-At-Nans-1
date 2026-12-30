import { PlayingCard, Suit } from '../types';
import {
  compareCardsInHand,
  effectiveSuit,
  isAceOfHearts,
  isTrumpCard,
  plainRankIndex,
  trumpRankIndex,
} from './cards';
import {
  getAllowedDiscardCount,
  getLegalBidAmounts,
  getLegalPlays,
} from './rules';
import {
  BidCall,
  BotObservation,
  partnerOfSeat,
  teamOfSeat,
} from './types';

const SUITS: readonly Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

/**
 * Simple transparent strength estimate for choosing trump or bidding.
 * Uses only the bot's own cards (never hidden information).
 */
export function evaluateSuitStrength(
  hand: readonly PlayingCard[],
  suit: Suit,
  plainAcesHigh: boolean
): number {
  let score = 0;
  for (const c of hand) {
    if (isTrumpCard(c, suit)) {
      const idx = trumpRankIndex(c, suit);
      if (idx === 0) score += 11; // 5 of trump
      else if (idx === 1) score += 8.5; // J of trump
      else if (idx === 2) score += 6.5; // A♥
      else if (idx === 3) score += 4.5; // A or K
      else if (idx <= 5) score += 3.5;
      else score += 2.2;
    } else {
      const pr = plainRankIndex(c, plainAcesHigh);
      if (pr === 0) score += 1.4; // plain high ace / king
      else if (pr === 1) score += 0.6;
    }
  }
  return score;
}

export function chooseBestTrumpSuit(obs: BotObservation): Suit {
  let bestSuit: Suit = 'spades';
  let bestScore = -1;
  for (const suit of SUITS) {
    const sc = evaluateSuitStrength(obs.myHand, suit, obs.rules.plainAcesHigh);
    if (sc > bestScore) {
      bestScore = sc;
      bestSuit = suit;
    }
  }
  return bestSuit;
}

function canBotDealerMine(obs: BotObservation): boolean {
  if (!obs.rules.allowDealerMine) return false;
  if (obs.seat !== obs.dealer) return false;
  if (obs.standingBid === null || obs.standingBidder === null) return false;
  if (obs.standingBidder === obs.dealer) return false;
  if (obs.passedSeats.includes(obs.seat)) return false;

  const teamScore = obs.scores[teamOfSeat(obs.seat)];
  if (
    obs.rules.endgameMinBid !== null &&
    obs.rules.endgameLockThreshold !== null &&
    teamScore >= obs.rules.endgameLockThreshold &&
    obs.standingBid < obs.rules.endgameMinBid
  ) {
    return false;
  }
  return true;
}

export function chooseBotBid(obs: BotObservation): BidCall {
  const team = teamOfSeat(obs.seat);
  const teamScore = obs.scores[team];
  const legalBids = getLegalBidAmounts(obs.rules, teamScore, obs.standingBid);
  const bestSuit = chooseBestTrumpSuit(obs);
  const rawStrength = evaluateSuitStrength(obs.myHand, bestSuit, obs.rules.plainAcesHigh);

  // Subtle difficulty variance without peeking at hidden cards
  const ambition =
    obs.difficulty === 'easy'
      ? -1.2
      : obs.difficulty === 'thoughtful'
        ? 0.4
        : 0;
  const strength = rawStrength + ambition;

  // Estimate reasonable maximum bid from own hand alone
  let targetBid = 0;
  if (strength >= 24) targetBid = 30;
  else if (strength >= 18) targetBid = 25;
  else if (strength >= 13) targetBid = 20;
  else if (strength >= 9) targetBid = 15;

  // Partner already holding standing bid: stay supportive and pass unless clearly stronger
  const partner = partnerOfSeat(obs.seat);
  if (obs.standingBidder === partner && obs.standingBid !== null && strength < 21) {
    return { kind: 'pass' };
  }

  // Dealer's "mine" consideration
  if (canBotDealerMine(obs) && obs.standingBid !== null) {
    if (strength >= obs.standingBid - 4 && targetBid >= obs.standingBid) {
      if (obs.difficulty === 'easy' && obs.standingBid >= 25) {
        return { kind: 'pass' };
      }
      return { kind: 'mine', amount: obs.standingBid };
    }
  }

  // Avoid stepping on forced minimum bid at >=100 with a weak hand
  if (legalBids.length === 0) {
    return { kind: 'pass' };
  }

  const candidate = legalBids.find((b) => b <= targetBid);
  if (candidate !== undefined) {
    return { kind: 'bid', amount: candidate };
  }

  return { kind: 'pass' };
}

function cardKeepValue(card: PlayingCard, trump: Suit, plainAcesHigh: boolean): number {
  if (isTrumpCard(card, trump)) {
    const idx = trumpRankIndex(card, trump);
    return 100 - idx * 5;
  }
  const pr = plainRankIndex(card, plainAcesHigh);
  if (pr === 0) return 18;
  if (pr === 1) return 10;
  if (pr === 2) return 5;
  return 1;
}

export function chooseBotKittyDiscards(obs: BotObservation): string[] {
  const trump = obs.trump ?? chooseBestTrumpSuit(obs);
  const discardCount = obs.myHand.length - 5;
  if (discardCount <= 0) return [];

  const sorted = obs.myHand
    .slice()
    .sort(
      (a, b) =>
        cardKeepValue(a, trump, obs.rules.plainAcesHigh) -
        cardKeepValue(b, trump, obs.rules.plainAcesHigh)
    );

  return sorted.slice(0, discardCount).map((c) => c.id);
}

export function chooseBotDrawDiscards(obs: BotObservation): string[] {
  const trump = obs.trump ?? chooseBestTrumpSuit(obs);
  const maxAllowed = getAllowedDiscardCount(
    obs.rules,
    obs.stockCount,
    obs.discardCount,
    obs.myHand.length
  );
  if (maxAllowed <= 0) return [];

  const wantToDrop: PlayingCard[] = [];
  for (const c of obs.myHand) {
    if (isTrumpCard(c, trump)) continue; // Always keep trumps
    const pr = plainRankIndex(c, obs.rules.plainAcesHigh);
    if (obs.difficulty === 'easy') {
      // Easy bot drops any non-trump except strongest ace/king
      if (pr >= 1) wantToDrop.push(c);
    } else if (obs.difficulty === 'thoughtful') {
      // Keep plain high ace/king to guard side suits
      if (pr >= 2) wantToDrop.push(c);
    } else {
      // Standard: keep only plain top card (ace if high, else king)
      if (pr >= 1) wantToDrop.push(c);
    }
  }

  // Sort weakest first
  wantToDrop.sort(
    (a, b) =>
      cardKeepValue(a, trump, obs.rules.plainAcesHigh) -
      cardKeepValue(b, trump, obs.rules.plainAcesHigh)
  );

  return wantToDrop.slice(0, maxAllowed).map((c) => c.id);
}

export function chooseBotCardPlay(obs: BotObservation): string {
  const trump = obs.trump!;
  const legal = getLegalPlays(
    obs.myHand,
    obs.currentHandPlays,
    trump,
    obs.rules,
    obs.bidAmount,
    obs.handNumber
  );
  const legalCards = obs.myHand.filter((c) => legal.legalCardIds.includes(c.id));
  if (legalCards.length === 1) return legalCards[0].id;

  const myTeam = teamOfSeat(obs.seat);
  const strengthOf = (c: PlayingCard) =>
    isTrumpCard(c, trump)
      ? 100 - trumpRankIndex(c, trump) * 5
      : 20 - Math.max(0, plainRankIndex(c, obs.rules.plainAcesHigh));

  // Easy bot: straightforward play (mildly prefers low trump or first legal card)
  if (obs.difficulty === 'easy') {
    const sorted = legalCards.slice().sort((a, b) => strengthOf(a) - strengthOf(b));
    return sorted[0].id;
  }

  // Leading a hand
  if (obs.currentHandPlays.length === 0) {
    const trumps = legalCards.filter((c) => isTrumpCard(c, trump));
    const plains = legalCards.filter((c) => !isTrumpCard(c, trump));

    if (obs.bidder !== null && teamOfSeat(obs.bidder) === myTeam && trumps.length > 0) {
      // Bidding side draws out trump using strongest if holding 5/J, else modest trump
      const sortedTrumps = trumps.slice().sort((a, b) => trumpRankIndex(a, trump) - trumpRankIndex(b, trump));
      if (trumpRankIndex(sortedTrumps[0], trump) <= 1 && obs.difficulty === 'thoughtful') {
        return sortedTrumps[0].id;
      }
      return sortedTrumps[sortedTrumps.length - 1].id;
    }

    if (plains.length > 0) {
      // Lead highest plain card to try to win without spending trump
      plains.sort(
        (a, b) =>
          plainRankIndex(a, obs.rules.plainAcesHigh) -
          plainRankIndex(b, obs.rules.plainAcesHigh)
      );
      return plains[0].id;
    }

    const sortedTrumps = trumps.slice().sort((a, b) => trumpRankIndex(b, trump) - trumpRankIndex(a, trump));
    return sortedTrumps[0].id;
  }

  // Following a hand
  const ledSuit = effectiveSuit(obs.currentHandPlays[0].card, trump);
  let currentWinner = obs.currentHandPlays[0];
  for (let i = 1; i < obs.currentHandPlays.length; i++) {
    if (
      compareCardsInHand(
        obs.currentHandPlays[i].card,
        currentWinner.card,
        trump,
        ledSuit,
        obs.rules.plainAcesHigh
      ) > 0
    ) {
      currentWinner = obs.currentHandPlays[i];
    }
  }

  const partnerWinning = teamOfSeat(currentWinner.seat) === myTeam;
  if (partnerWinning && (obs.difficulty === 'thoughtful' || obs.currentHandPlays.length === 3)) {
    // Partner currently has the hand — shed weakest legal card (keep A♥ and top trumps!)
    const weakest = legalCards.slice().sort((a, b) => strengthOf(a) - strengthOf(b));
    return weakest[0].id;
  }

  // Try to win as cheaply as possible
  const winningCards = legalCards.filter(
    (c) => compareCardsInHand(c, currentWinner.card, trump, ledSuit, obs.rules.plainAcesHigh) > 0
  );
  if (winningCards.length > 0) {
    // Pick weakest winning card (avoid wasting 5 of trump if J or lower wins, unless last trump)
    winningCards.sort((a, b) => strengthOf(a) - strengthOf(b));
    // Thoughtful bonus check: if holding top trump and opponent played a trump, still win cheaply
    if (obs.difficulty === 'thoughtful' && winningCards.length > 1 && isAceOfHearts(winningCards[0])) {
      return winningCards[0].id;
    }
    return winningCards[0].id;
  }

  // Cannot win — discard weakest legal card
  const weakest = legalCards.slice().sort((a, b) => strengthOf(a) - strengthOf(b));
  return weakest[0].id;
}
