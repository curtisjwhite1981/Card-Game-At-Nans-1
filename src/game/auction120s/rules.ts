import { PlayingCard, Suit } from '../types';
import {
  compareCardsInHand,
  effectiveSuit,
  isAceOfHearts,
  isTrumpCard,
  trumpRankIndex,
} from './cards';
import { AuctionHouseRules, PlayedCard, RenegingPolicy } from './types';

/**
 * Returns the maximum number of cards the current draw-turn player is allowed to discard
 * under the chosen house rules and remaining stock/discards.
 */
export function getAllowedDiscardCount(
  rules: AuctionHouseRules,
  stockLength: number,
  eligibleDiscardPoolLength: number,
  handSize: number
): number {
  const baseMax = Math.min(rules.maxDiscardsPerPlayer, handSize);

  switch (rules.stockShortagePolicy) {
    case 'cap_4':
      return Math.min(baseMax, 4, stockLength);
    case 'no_recycle_remaining':
      return Math.min(baseMax, stockLength);
    case 'recycle_after_draw':
      return Math.min(baseMax, stockLength + eligibleDiscardPoolLength);
    case 'unselected':
    default:
      return 0;
  }
}

/**
 * Returns the privileged top trump rank indices allowed under the selected reneging policy.
 * Index 0 = 5 of trump, 1 = J of trump, 2 = A♥.
 */
export function getPrivilegedTrumpIndices(policy: RenegingPolicy): readonly number[] {
  switch (policy) {
    case 'top_three':
      return [0, 1, 2];
    case 'five_and_jack':
      return [0, 1];
    case 'five_only':
      return [0];
    case 'none':
    default:
      return [];
  }
}

/**
 * Determines whether a held trump card is protected (privileged) against the ORIGINAL led trump card.
 * Reneging always depends on the original lead, never a stronger card added later in the hand.
 */
export function isTrumpPrivilegedAgainstLead(
  heldCard: PlayingCard,
  originalLeadCard: PlayingCard,
  trump: Suit,
  policy: RenegingPolicy
): boolean {
  if (!isTrumpCard(heldCard, trump) || !isTrumpCard(originalLeadCard, trump)) {
    return false;
  }
  const privileged = getPrivilegedTrumpIndices(policy);
  const heldIdx = trumpRankIndex(heldCard, trump);
  const leadIdx = trumpRankIndex(originalLeadCard, trump);
  if (!privileged.includes(heldIdx)) return false;
  // Strictly higher trump than the original lead (lower index = stronger)
  return heldIdx < leadIdx;
}

export interface LegalPlaysInfo {
  legalCardIds: string[];
  /** Human-readable explanation of why a given card is illegal. */
  illegalReasons: Record<string, string>;
  /** Brief summary of the active obligation for this turn. */
  obligationSummary: string;
  /** True when player holds only privileged top trumps against a lower trump lead. */
  renegingAvailable: boolean;
}

export function getLegalPlays(
  hand: readonly PlayingCard[],
  currentHandPlays: readonly PlayedCard[],
  trump: Suit,
  rules: AuctionHouseRules,
  bidAmount: number | null,
  handNumber: number
): LegalPlaysInfo {
  const illegalReasons: Record<string, string> = {};

  // Leading a hand
  if (currentHandPlays.length === 0) {
    if (rules.requireTrumpLeadOn30 && bidAmount === 30 && handNumber === 1) {
      const trumps = hand.filter((c) => isTrumpCard(c, trump));
      if (trumps.length > 0) {
        const legalIds = trumps.map((c) => c.id);
        for (const c of hand) {
          if (!legalIds.includes(c.id)) {
            illegalReasons[c.id] = 'This house rule requires leading trump on a bid of 30.';
          }
        }
        return {
          legalCardIds: legalIds,
          illegalReasons,
          obligationSummary: 'Lead a trump card (house rule for bid of 30).',
          renegingAvailable: false,
        };
      }
    }
    return {
      legalCardIds: hand.map((c) => c.id),
      illegalReasons,
      obligationSummary: 'Lead any card from your hand.',
      renegingAvailable: false,
    };
  }

  // Always use the ORIGINAL lead card for both following suit and reneging
  const leadCard = currentHandPlays[0].card;
  const ledSuit = effectiveSuit(leadCard, trump);
  const trumpLed = isTrumpCard(leadCard, trump);

  if (trumpLed) {
    const myTrumps = hand.filter((c) => isTrumpCard(c, trump));
    if (myTrumps.length === 0) {
      return {
        legalCardIds: hand.map((c) => c.id),
        illegalReasons,
        obligationSummary: 'No trump held — play any card.',
        renegingAvailable: false,
      };
    }

    const unprotectedTrumps = myTrumps.filter(
      (c) => !isTrumpPrivilegedAgainstLead(c, leadCard, trump, rules.renegingPolicy)
    );

    if (unprotectedTrumps.length === 0) {
      // Every trump held is privileged against the original trump lead: legal reneging applies!
      return {
        legalCardIds: hand.map((c) => c.id),
        illegalReasons,
        obligationSummary:
          'Legal reneging applies: your top trump is protected against the original lead, so you may play any card.',
        renegingAvailable: true,
      };
    }

    // Ordinary trump present (or higher trump led removing privilege): must play some trump (may choose protected one)
    const legalIds = myTrumps.map((c) => c.id);
    const hasProtected = unprotectedTrumps.length < myTrumps.length;
    const reason = hasProtected
      ? 'You hold an unprotected trump, so you must play a trump (any trump you hold is allowed).'
      : `Trump (${trump}) was led, and you must follow with a trump.`;
    for (const c of hand) {
      if (!legalIds.includes(c.id)) {
        illegalReasons[c.id] = reason;
      }
    }
    return {
      legalCardIds: legalIds,
      illegalReasons,
      obligationSummary: hasProtected
        ? 'Follow trump — you also hold an ordinary trump, so you must play any trump.'
        : 'Follow trump (no compulsory overtrump).',
      renegingAvailable: false,
    };
  }

  // Plain suit led
  if (rules.plainFollowPolicy === 'any_card') {
    return {
      legalCardIds: hand.map((c) => c.id),
      illegalReasons,
      obligationSummary: 'Play any card (free plain-suit house rule).',
      renegingAvailable: false,
    };
  }

  const matchingPlain = hand.filter((c) => effectiveSuit(c, trump) === ledSuit);
  const myTrumps = hand.filter((c) => isTrumpCard(c, trump));

  if (matchingPlain.length === 0) {
    // Void in the led plain suit: may discard another plain card OR trump
    return {
      legalCardIds: hand.map((c) => c.id),
      illegalReasons,
      obligationSummary: `Void in ${ledSuit} — you may trump or discard any plain card.`,
      renegingAvailable: false,
    };
  }

  // Holding the led plain suit: follow that suit OR play trump (even while holding led suit)
  const legalIds = hand
    .filter((c) => effectiveSuit(c, trump) === ledSuit || isTrumpCard(c, trump))
    .map((c) => c.id);

  for (const c of hand) {
    if (!legalIds.includes(c.id)) {
      illegalReasons[c.id] = isAceOfHearts(c)
        ? 'A♥ is always trump.'
        : `You must follow ${ledSuit} or play trump.`;
    }
  }

  return {
    legalCardIds: legalIds,
    illegalReasons,
    obligationSummary:
      myTrumps.length > 0
        ? `Follow ${ledSuit} or play trump.`
        : `Follow ${ledSuit}.`,
    renegingAvailable: false,
  };
}

export function determineHandWinner(
  plays: readonly PlayedCard[],
  trump: Suit,
  plainAcesHigh: boolean
): PlayedCard {
  const ledSuit = effectiveSuit(plays[0].card, trump);
  let winner = plays[0];
  for (let i = 1; i < plays.length; i++) {
    const candidate = plays[i];
    if (compareCardsInHand(candidate.card, winner.card, trump, ledSuit, plainAcesHigh) > 0) {
      winner = candidate;
    }
  }
  return winner;
}

export function getMinimumAllowedBid(
  rules: AuctionHouseRules,
  seatTeamScore: number,
  standingBid: number | null
): number | null {
  const endgameMin =
    rules.endgameMinBid !== null &&
    rules.endgameLockThreshold !== null &&
    seatTeamScore >= rules.endgameLockThreshold
      ? rules.endgameMinBid
      : rules.minBidBase;

  const baseFloor = Math.max(rules.minBidBase, endgameMin);
  const minRequired = standingBid === null ? baseFloor : Math.max(baseFloor, standingBid + 1);

  const candidates = rules.permittedBids.filter((b) => b >= minRequired);
  return candidates.length > 0 ? Math.min(...candidates) : null;
}

export function getLegalBidAmounts(
  rules: AuctionHouseRules,
  seatTeamScore: number,
  standingBid: number | null
): number[] {
  const endgameMin =
    rules.endgameMinBid !== null &&
    rules.endgameLockThreshold !== null &&
    seatTeamScore >= rules.endgameLockThreshold
      ? rules.endgameMinBid
      : rules.minBidBase;
  const baseFloor = Math.max(rules.minBidBase, endgameMin);
  const minRequired = standingBid === null ? baseFloor : Math.max(baseFloor, standingBid + 1);
  return rules.permittedBids.filter((b) => b >= minRequired);
}
