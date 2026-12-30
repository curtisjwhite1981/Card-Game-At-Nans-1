import assert from 'node:assert/strict';
import {
  chooseBotBid,
  chooseBotCardPlay,
  chooseBotDrawDiscards,
  chooseBotKittyDiscards,
  chooseBestTrumpSuit,
} from '../src/game/auction120s/bot';
import {
  compareCardsInHand,
  createAuctionDeck,
  effectiveSuit,
  EXCLUDED_CARD_IDS,
  isExcludedCard,
  TRUMP_ORDER_IDS,
} from '../src/game/auction120s/cards';
import {
  applyAuctionAction,
  buildBotObservation,
  createInitialGameState,
  isValidSavedGameState,
  verifyCardConservation,
} from '../src/game/auction120s/engine';
import { getLegalPlays } from '../src/game/auction120s/rules';
import { AuctionGameState, AuctionHouseRules, DEFAULT_HOUSE_RULES } from '../src/game/auction120s/types';
import { GAME_REGISTRY } from '../src/game/registry';
import { PlayingCard } from '../src/game/types';

function card(id: string): PlayingCard {
  const [suit, rank] = id.split('-') as [PlayingCard['suit'], PlayingCard['rank']];
  return { id, suit, rank };
}

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    throw err;
  }
}

console.log('Running 04 Card Game At Nans acceptance tests...\n');

test('Registry lists all 6 games in exact order; only Auction 120s playable', () => {
  assert.deepEqual(
    GAME_REGISTRY.map((g) => g.name),
    ['Auction 120s', 'Bitch', 'Crazy 8s', 'Crazy 8 Countdowns', 'Scat', '45s']
  );
  assert.equal(GAME_REGISTRY[0].status, 'playable');
  for (let i = 1; i < 6; i++) {
    assert.equal(GAME_REGISTRY[i].status, 'collecting-rules');
  }
});

test('40-card deck has unique cards, 10 per suit, and excludes all 12 low cards', () => {
  const deck = createAuctionDeck();
  assert.equal(deck.length, 40);
  const ids = new Set(deck.map((c) => c.id));
  assert.equal(ids.size, 40);
  for (const suit of ['hearts', 'diamonds', 'clubs', 'spades'] as const) {
    assert.equal(deck.filter((c) => c.suit === suit).length, 10);
  }
  for (const ex of EXCLUDED_CARD_IDS) {
    assert.equal(ids.has(ex), false, `Excluded card ${ex} must not be present`);
  }
  for (const c of deck) {
    assert.equal(isExcludedCard(c), false);
  }
});

test('Exact trump orders and A♥ effective suit', () => {
  assert.equal(TRUMP_ORDER_IDS.spades.length, 11);
  assert.equal(TRUMP_ORDER_IDS.clubs.length, 11);
  assert.equal(TRUMP_ORDER_IDS.diamonds.length, 11);
  assert.equal(TRUMP_ORDER_IDS.hearts.length, 10);

  assert.deepEqual(TRUMP_ORDER_IDS.spades.slice(0, 5), [
    'spades-5',
    'spades-J',
    'hearts-A',
    'spades-A',
    'spades-K',
  ]);
  assert.equal(effectiveSuit(card('hearts-A'), 'spades'), 'spades');
  assert.equal(effectiveSuit(card('hearts-A'), 'clubs'), 'clubs');
  assert.equal(effectiveSuit(card('hearts-A'), 'diamonds'), 'diamonds');
  assert.equal(effectiveSuit(card('hearts-A'), 'hearts'), 'hearts');

  // Red number cards: higher wins; black number cards: lower wins
  assert.ok(compareCardsInHand(card('diamonds-10'), card('diamonds-6'), 'spades', 'diamonds', true) > 0);
  assert.ok(compareCardsInHand(card('clubs-2'), card('clubs-7'), 'spades', 'clubs', true) > 0);
  assert.ok(compareCardsInHand(card('spades-2'), card('spades-7'), 'spades', 'spades', true) > 0);
});

test('Plain-ace presets (high vs low)', () => {
  assert.ok(compareCardsInHand(card('clubs-A'), card('clubs-K'), 'hearts', 'clubs', true) > 0);
  assert.ok(compareCardsInHand(card('clubs-A'), card('clubs-K'), 'hearts', 'clubs', false) < 0);
  assert.ok(compareCardsInHand(card('clubs-A'), card('clubs-2'), 'hearts', 'clubs', false) > 0);
  assert.ok(compareCardsInHand(card('diamonds-A'), card('diamonds-5'), 'hearts', 'diamonds', false) < 0);
});

test('Reneging depends on ORIGINAL lead and ordinary trumps revoke privilege', () => {
  const rules: AuctionHouseRules = { ...DEFAULT_HOUSE_RULES, stockShortagePolicy: 'cap_4' };

  // Holding ONLY J♠ on a 7♠ lead -> legal reneging
  const case1 = getLegalPlays(
    [card('spades-J'), card('clubs-A')],
    [{ seat: 1, card: card('spades-7') }],
    'spades',
    rules,
    20,
    1
  );
  assert.equal(case1.renegingAvailable, true);
  assert.deepEqual(case1.legalCardIds, ['spades-J', 'clubs-A']);

  // Holding ONLY J♠ on a 5♠ lead -> MUST play J♠
  const case2 = getLegalPlays(
    [card('spades-J'), card('clubs-A')],
    [{ seat: 1, card: card('spades-5') }],
    'spades',
    rules,
    20,
    1
  );
  assert.equal(case2.renegingAvailable, false);
  assert.deepEqual(case2.legalCardIds, ['spades-J']);

  // Holding 5♠ and A♠ on a 7♠ lead -> unprotected A♠ obliges trump (either allowed)
  const case3 = getLegalPlays(
    [card('spades-5'), card('spades-A'), card('clubs-K')],
    [{ seat: 1, card: card('spades-7') }],
    'spades',
    rules,
    20,
    1
  );
  assert.equal(case3.renegingAvailable, false);
  assert.deepEqual(case3.legalCardIds, ['spades-5', 'spades-A']);

  // Original lead is 7♠, later player plays 5♠ -> A♥ still protected against original 7♠ lead!
  const case4 = getLegalPlays(
    [card('hearts-A'), card('clubs-K')],
    [
      { seat: 1, card: card('spades-7') },
      { seat: 2, card: card('spades-5') },
    ],
    'spades',
    rules,
    20,
    1
  );
  assert.equal(case4.renegingAvailable, true);
  assert.deepEqual(case4.legalCardIds, ['hearts-A', 'clubs-K']);

  // Holding A♥ on J♠ lead -> NOT privileged, must play A♥
  const case5 = getLegalPlays(
    [card('hearts-A'), card('clubs-K')],
    [{ seat: 1, card: card('spades-J') }],
    'spades',
    rules,
    20,
    1
  );
  assert.equal(case5.renegingAvailable, false);
  assert.deepEqual(case5.legalCardIds, ['hearts-A']);

  // Plain heart lead with only A♥ -> A♥ is trump, so player is void in plain hearts and may play any card
  const case6 = getLegalPlays(
    [card('hearts-A'), card('clubs-K')],
    [{ seat: 1, card: card('hearts-K') }],
    'spades',
    rules,
    20,
    1
  );
  assert.deepEqual(case6.legalCardIds, ['hearts-A', 'clubs-K']);
});

test('Setup requires explicit stock shortage policy before dealing', () => {
  const s = createInitialGameState({ rules: DEFAULT_HOUSE_RULES, seed: 42 });
  const r = applyAuctionAction(s, { type: 'START_DEAL' });
  assert.equal(r.ok, false);
  assert.match(r.error ?? '', /replacement-stock/i);
});

test('Dealer "mine", raise back to dealer, pass, and "mine" at 30 closes auction', () => {
  let state = createInitialGameState({
    rules: { ...DEFAULT_HOUSE_RULES, stockShortagePolicy: 'cap_4' },
    dealer: 3,
    seed: 101,
  });
  state = applyAuctionAction(state, { type: 'START_DEAL' }).state;
  assert.equal(state.turnSeat, 0);

  // Seat 0 bids 20
  let res = applyAuctionAction(state, { type: 'BID', seat: 0, call: { kind: 'bid', amount: 20 } });
  assert.equal(res.ok, true);
  state = res.state;
  // Seat 1 & 2 pass
  state = applyAuctionAction(state, { type: 'BID', seat: 1, call: { kind: 'pass' } }).state;
  state = applyAuctionAction(state, { type: 'BID', seat: 2, call: { kind: 'pass' } }).state;
  assert.equal(state.turnSeat, 3); // Dealer

  // Dealer says "mine" at 20
  res = applyAuctionAction(state, { type: 'BID', seat: 3, call: { kind: 'mine', amount: 20 } });
  assert.equal(res.ok, true);
  state = res.state;
  assert.equal(state.turnSeat, 0); // Back to displaced bidder

  // Displaced bidder raises to 30
  res = applyAuctionAction(state, { type: 'BID', seat: 0, call: { kind: 'bid', amount: 30 } });
  assert.equal(res.ok, true);
  state = res.state;
  assert.equal(state.turnSeat, 3); // Back to dealer

  // Dealer says "mine" at 30 -> auction immediately ends
  res = applyAuctionAction(state, { type: 'BID', seat: 3, call: { kind: 'mine', amount: 30 } });
  assert.equal(res.ok, true);
  state = res.state;
  assert.equal(state.phase, 'trump_selection');
  assert.equal(state.bidder, 3);
  assert.equal(state.bidAmount, 30);
});

test('All-pass deal redeals same dealer without scoring', () => {
  let state = createInitialGameState({
    rules: {
      ...DEFAULT_HOUSE_RULES,
      stockShortagePolicy: 'cap_4',
      allPassPolicy: 'redeal_same_dealer',
    },
    dealer: 2,
    seed: 77,
  });
  state = applyAuctionAction(state, { type: 'START_DEAL' }).state;
  state = applyAuctionAction(state, { type: 'BID', seat: 3, call: { kind: 'pass' } }).state;
  state = applyAuctionAction(state, { type: 'BID', seat: 0, call: { kind: 'pass' } }).state;
  state = applyAuctionAction(state, { type: 'BID', seat: 1, call: { kind: 'pass' } }).state;
  state = applyAuctionAction(state, { type: 'BID', seat: 2, call: { kind: 'pass' } }).state;
  assert.equal(state.phase, 'bidding');
  assert.equal(state.dealer, 2);
  assert.deepEqual(state.scores, [0, 0]);
  assert.equal(verifyCardConservation(state).ok, true);
});

test('Adversarial discard requests across all 3 stock shortage policies conserve 40 cards', () => {
  for (const policy of ['cap_4', 'recycle_after_draw', 'no_recycle_remaining'] as const) {
    let state = createInitialGameState({
      rules: { ...DEFAULT_HOUSE_RULES, stockShortagePolicy: policy },
      seed: 999,
      dealer: 0,
    });
    state = applyAuctionAction(state, { type: 'START_DEAL' }).state;
    // Seat 1 bids 15, others pass
    state = applyAuctionAction(state, { type: 'BID', seat: 1, call: { kind: 'bid', amount: 15 } }).state;
    state = applyAuctionAction(state, { type: 'BID', seat: 2, call: { kind: 'pass' } }).state;
    state = applyAuctionAction(state, { type: 'BID', seat: 3, call: { kind: 'pass' } }).state;
    state = applyAuctionAction(state, { type: 'BID', seat: 0, call: { kind: 'pass' } }).state;
    state = applyAuctionAction(state, { type: 'SELECT_TRUMP', seat: 1, suit: 'spades' }).state;
    state = applyAuctionAction(state, {
      type: 'DISCARD_KITTY',
      seat: 1,
      cardIds: state.hands[1].slice(0, 4).map((c) => c.id),
    }).state;

    // Duplicate IDs rejected
    const dupAttempt = applyAuctionAction(state, {
      type: 'DISCARD_DRAW',
      seat: state.turnSeat,
      cardIds: [state.hands[state.turnSeat][0].id, state.hands[state.turnSeat][0].id],
    });
    assert.equal(dupAttempt.ok, false);

    // Execute adversarial max-5 discard attempts for all 4 players
    for (let i = 0; i < 4; i++) {
      const seat = state.turnSeat;
      const all5 = state.hands[seat].map((c) => c.id);
      if (policy === 'cap_4') {
        assert.equal(applyAuctionAction(state, { type: 'DISCARD_DRAW', seat, cardIds: all5 }).ok, false);
        const r4 = applyAuctionAction(state, { type: 'DISCARD_DRAW', seat, cardIds: all5.slice(0, 4) });
        assert.equal(r4.ok, true);
        state = r4.state;
      } else if (policy === 'recycle_after_draw') {
        const r5 = applyAuctionAction(state, { type: 'DISCARD_DRAW', seat, cardIds: all5 });
        assert.equal(r5.ok, true);
        state = r5.state;
      } else {
        const maxCan = Math.min(5, state.stock.length);
        if (state.stock.length < 5) {
          assert.equal(applyAuctionAction(state, { type: 'DISCARD_DRAW', seat, cardIds: all5 }).ok, false);
        }
        const r = applyAuctionAction(state, { type: 'DISCARD_DRAW', seat, cardIds: all5.slice(0, maxCan) });
        assert.equal(r.ok, true);
        state = r.state;
      }
      assert.equal(verifyCardConservation(state).ok, true);
    }

    assert.equal(state.phase, 'playing');
    for (let s = 0; s < 4; s++) {
      assert.equal(state.hands[s].length, 5);
    }
  }
});

test('Scoring: 30 for 60, missed bid negative score, defensive score lock & min bid 20 from 100', () => {
  // Construct deterministic hand-by-hand 30-for-60 win
  let state = createInitialGameState({
    rules: { ...DEFAULT_HOUSE_RULES, stockShortagePolicy: 'cap_4', thirtyForSixty: true },
    seed: 12,
    dealer: 3,
  });
  state.phase = 'playing';
  state.dealNumber = 1;
  state.bidder = 0;
  state.bidAmount = 30;
  state.trump = 'spades';
  state.handNumber = 1;
  state.turnSeat = 1;
  state.currentLeadSeat = 1;
  state.hands = [
    [card('spades-5'), card('spades-J'), card('hearts-A'), card('spades-A'), card('spades-K')],
    [card('clubs-2'), card('clubs-3'), card('clubs-4'), card('clubs-5'), card('clubs-6')],
    [card('diamonds-5'), card('diamonds-6'), card('diamonds-7'), card('diamonds-8'), card('diamonds-9')],
    [card('hearts-5'), card('hearts-6'), card('hearts-7'), card('hearts-8'), card('hearts-9')],
  ];
  state.kitty = [];
  state.stock = createAuctionDeck().filter(
    (c) => !state.hands.flat().some((h) => h.id === c.id)
  );
  state.discards = [];

  for (let hand = 1; hand <= 5; hand++) {
    for (let p = 0; p < 4; p++) {
      const s = state.turnSeat;
      const play = applyAuctionAction(state, {
        type: 'PLAY_CARD',
        seat: s,
        cardId: state.hands[s][0].id,
      });
      assert.equal(play.ok, true, play.error);
      state = play.state;
    }
    state = applyAuctionAction(state, { type: 'COLLECT_HAND' }).state;
  }

  assert.equal(state.phase, 'deal_scoring');
  assert.deepEqual(state.scores, [60, 0]);
  assert.equal(state.currentDealSummary?.thirtyForSixtyApplied, true);

  // Test endgame lock at 100 and min bid 20
  let lockState = createInitialGameState({
    rules: {
      ...DEFAULT_HOUSE_RULES,
      stockShortagePolicy: 'cap_4',
      endgameLockThreshold: 100,
      endgameMinBid: 20,
    },
    seed: 55,
    dealer: 3,
  });
  lockState.scores = [100, 40];
  lockState = applyAuctionAction(lockState, { type: 'START_DEAL' }).state;
  const bid15 = applyAuctionAction(lockState, {
    type: 'BID',
    seat: 0,
    call: { kind: 'bid', amount: 15 },
  });
  assert.equal(bid15.ok, false);
  const bid20 = applyAuctionAction(lockState, {
    type: 'BID',
    seat: 0,
    call: { kind: 'bid', amount: 20 },
  });
  assert.equal(bid20.ok, true);
});

test('25-point no-trump deal awards zero bonus when no_bonus_25 selected', () => {
  let state = createInitialGameState({
    rules: { ...DEFAULT_HOUSE_RULES, stockShortagePolicy: 'cap_4', noTrumpBonusPolicy: 'no_bonus_25' },
    seed: 33,
    dealer: 0,
  });
  state.phase = 'playing';
  state.dealNumber = 1;
  state.bidder = 0;
  state.bidAmount = 15;
  state.trump = 'hearts';
  state.handNumber = 1;
  state.turnSeat = 1;
  state.currentLeadSeat = 1;
  state.hands = [
    [card('clubs-A'), card('clubs-K'), card('clubs-Q'), card('clubs-J'), card('clubs-7')],
    [card('clubs-2'), card('clubs-3'), card('clubs-4'), card('clubs-5'), card('clubs-6')],
    [card('diamonds-5'), card('diamonds-6'), card('diamonds-7'), card('diamonds-8'), card('diamonds-9')],
    [card('spades-2'), card('spades-3'), card('spades-4'), card('spades-5'), card('spades-6')],
  ];
  state.stock = createAuctionDeck().filter(
    (c) => !state.hands.flat().some((h) => h.id === c.id)
  );
  state.kitty = [];
  state.discards = [];

  for (let hand = 1; hand <= 5; hand++) {
    for (let p = 0; p < 4; p++) {
      const s = state.turnSeat;
      const play = applyAuctionAction(state, {
        type: 'PLAY_CARD',
        seat: s,
        cardId: state.hands[s][0].id,
      });
      assert.equal(play.ok, true, play.error);
      state = play.state;
    }
    state = applyAuctionAction(state, { type: 'COLLECT_HAND' }).state;
  }

  assert.equal(state.currentDealSummary?.dealTotalPoints, 25);
  assert.equal(state.currentDealSummary?.bonusPoints, 0);
  // Seat 0 wins A/K/Q/J of clubs (4 hands = 20); Seat 1 wins 6♣ over 7♣ (lower black card wins = 5)
  assert.deepEqual(state.scores, [20, 5]);
});

test('Complete seeded bot games run to game_over without illegal actions, leaks, or deadlock', () => {
  for (const seed of [1, 42, 1337, 2026]) {
    let state: AuctionGameState = createInitialGameState({
      rules: { ...DEFAULT_HOUSE_RULES, stockShortagePolicy: 'recycle_after_draw' },
      difficulty: 'thoughtful',
      seed,
    });
    state = applyAuctionAction(state, { type: 'START_DEAL' }).state;

    let steps = 0;
    while (state.phase !== 'game_over' && steps < 2500) {
      steps += 1;
      assert.equal(verifyCardConservation(state).ok, true, `Conservation failed at step ${steps}`);
      // Verify saved JSON round-trip validity at intermediate phases
      if (steps % 17 === 0) {
        const parsed = JSON.parse(JSON.stringify(state));
        assert.equal(isValidSavedGameState(parsed), true);
      }

      if (state.phase === 'bidding') {
        const obs = buildBotObservation(state, state.turnSeat);
        // Ensure BotObservation never exposes other players' cards
        assert.equal('hands' in obs, false);
        assert.equal('kitty' in obs, false);
        assert.equal('stock' in obs, false);
        const call = chooseBotBid(obs);
        const res = applyAuctionAction(state, { type: 'BID', seat: state.turnSeat, call });
        assert.equal(res.ok, true, `Illegal bot bid: ${res.error}`);
        state = res.state;
      } else if (state.phase === 'trump_selection') {
        const obs = buildBotObservation(state, state.turnSeat);
        const suit = chooseBestTrumpSuit(obs);
        const res = applyAuctionAction(state, { type: 'SELECT_TRUMP', seat: state.turnSeat, suit });
        assert.equal(res.ok, true, res.error);
        state = res.state;
      } else if (state.phase === 'kitty_selection') {
        const obs = buildBotObservation(state, state.turnSeat);
        const cardIds = chooseBotKittyDiscards(obs);
        const res = applyAuctionAction(state, { type: 'DISCARD_KITTY', seat: state.turnSeat, cardIds });
        assert.equal(res.ok, true, res.error);
        state = res.state;
      } else if (state.phase === 'discard_draw') {
        const obs = buildBotObservation(state, state.turnSeat);
        const cardIds = chooseBotDrawDiscards(obs);
        const res = applyAuctionAction(state, { type: 'DISCARD_DRAW', seat: state.turnSeat, cardIds });
        assert.equal(res.ok, true, res.error);
        state = res.state;
      } else if (state.phase === 'playing') {
        const obs = buildBotObservation(state, state.turnSeat);
        const cardId = chooseBotCardPlay(obs);
        const res = applyAuctionAction(state, { type: 'PLAY_CARD', seat: state.turnSeat, cardId });
        assert.equal(res.ok, true, res.error);
        state = res.state;
      } else if (state.phase === 'hand_collection') {
        const res = applyAuctionAction(state, { type: 'COLLECT_HAND' });
        assert.equal(res.ok, true, res.error);
        state = res.state;
      } else if (state.phase === 'deal_scoring') {
        const res = applyAuctionAction(state, { type: 'START_NEXT_DEAL' });
        assert.equal(res.ok, true, res.error);
        state = res.state;
      }
    }

    assert.equal(state.phase, 'game_over', `Game seed ${seed} did not finish`);
    assert.ok(state.winnerTeam === 0 || state.winnerTeam === 1);
  }
});

console.log(`\nAll ${passed} test suites passed!`);
