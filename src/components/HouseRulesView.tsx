import React from 'react';
import {
  AuctionHouseRules,
  DEFAULT_HOUSE_RULES,
  STOCK_POLICY_OPTIONS,
} from '../game/auction120s/types';

interface HouseRulesViewProps {
  rules: AuctionHouseRules;
  hasActiveGame: boolean;
  onChangeRules: (next: AuctionHouseRules) => void;
  onResetDefaults: () => void;
}

export const HouseRulesView: React.FC<HouseRulesViewProps> = ({
  rules,
  hasActiveGame,
  onChangeRules,
  onResetDefaults,
}) => {
  const update = <K extends keyof AuctionHouseRules>(key: K, value: AuctionHouseRules[K]) => {
    onChangeRules({ ...rules, [key]: value });
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] beadboard-surface py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="pb-6 border-b border-[#3B261B]/15 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm text-[#5D4A3C]">Auction 120s · Saved preset for future games</p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#241913]">
              House rules
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#5D4A3C] max-w-2xl">
              Confirmed family rules (40-card deck, “hand” and “deal” terminology, dealer’s “mine”,
              and A♥ always trump) remain fixed. Provisional options can be adjusted here.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetDefaults}
            className="touch-target rounded-lg border border-[#3B261B]/25 bg-[#FCF8EE] px-4 py-2 text-sm font-medium text-[#241913] hover:bg-[#EFE4CE] whitespace-nowrap shrink-0"
          >
            Restore baseline
          </button>
        </header>

        {hasActiveGame && (
          <div
            role="note"
            className="mt-6 rounded-xl border border-[#C8862B]/45 bg-[#FDF7E8] p-4 text-sm text-[#3B261B]"
          >
            An Auction 120s game is currently in progress. Its rules stay locked so the active game
            is never altered mid-deal. Any changes you make here will apply to your next new game.
          </div>
        )}

        <div className="mt-8 space-y-8">
          {/* Mandatory stock shortage policy */}
          <section className="rounded-xl border border-[#9F2A22]/30 bg-[#FDF4F2] p-6">
            <h2 className="font-display text-xl font-semibold text-[#241913]">
              Replacement-stock shortage rule
            </h2>
            <p className="mt-1.5 text-sm text-[#5D4A3C] leading-relaxed">
              A 40-card deck minus 20 dealt cards and a 4-card kitty leaves 16 cards in stock. Four
              players discarding five could ask for 20 replacements. Choose how your table handles
              this before dealing:
            </p>
            <div className="mt-4 space-y-3">
              {STOCK_POLICY_OPTIONS.map((opt) => {
                const selected = rules.stockShortagePolicy === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-3 rounded-lg p-4 border cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#FFFDF8] border-[#1B3B2B] ring-1 ring-[#1B3B2B]'
                        : 'bg-[#FFFDF8]/70 border-[#3B261B]/18 hover:bg-[#FFFDF8]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="stock-policy"
                      checked={selected}
                      onChange={() => update('stockShortagePolicy', opt.id)}
                      className="mt-1 w-4 h-4 accent-[#1B3B2B]"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-[#241913]">
                        {opt.label}
                      </span>
                      <span className="block mt-1 text-xs sm:text-sm text-[#5D4A3C] leading-relaxed">
                        {opt.detail}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Bidding & Pre-play */}
          <section className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
              Bidding and pre-play
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">Kitty size</span>
                <select
                  value={rules.kittySize}
                  onChange={(e) => update('kittySize', Number(e.target.value) as 0 | 3 | 4)}
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value={4}>4 cards (provisional baseline)</option>
                  <option value={3}>3 cards</option>
                  <option value={0}>No kitty</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">All-pass deal</span>
                <select
                  value={rules.allPassPolicy}
                  onChange={(e) =>
                    update(
                      'allPassPolicy',
                      e.target.value as AuctionHouseRules['allPassPolicy']
                    )
                  }
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value="redeal_same_dealer">Redeal with same dealer (default)</option>
                  <option value="dealer_forced_15">Force dealer to take minimum bid</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">Minimum opening bid</span>
                <select
                  value={rules.minBidBase}
                  onChange={(e) => update('minBidBase', Number(e.target.value) as 15 | 20)}
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value={15}>15 (baseline)</option>
                  <option value={20}>20</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">Opening leader</span>
                <select
                  value={rules.openingLeadPolicy}
                  onChange={(e) =>
                    update(
                      'openingLeadPolicy',
                      e.target.value as AuctionHouseRules['openingLeadPolicy']
                    )
                  }
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value="left_of_bidder">Player left of bidder (baseline)</option>
                  <option value="bidder">Winning bidder leads</option>
                </select>
              </label>
            </div>

            <div className="pt-2 space-y-3 border-t border-[#3B261B]/10">
              <label className="flex items-center gap-3 cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={rules.allowDealerMine}
                  onChange={(e) => update('allowDealerMine', e.target.checked)}
                  className="w-5 h-5 accent-[#1B3B2B]"
                />
                <span className="text-sm text-[#241913]">
                  Dealer may say <strong>“mine”</strong> to match the standing bid
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={rules.bidderDrawsAfterKitty}
                  onChange={(e) => update('bidderDrawsAfterKitty', e.target.checked)}
                  className="w-5 h-5 accent-[#1B3B2B]"
                />
                <span className="text-sm text-[#241913]">
                  Winning bidder participates in the discard-and-draw stage after kitty selection
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={rules.requireTrumpLeadOn30}
                  onChange={(e) => update('requireTrumpLeadOn30', e.target.checked)}
                  className="w-5 h-5 accent-[#1B3B2B]"
                />
                <span className="text-sm text-[#241913]">
                  Require leading trump on hand 1 when a bid of 30 is called
                </span>
              </label>
            </div>
          </section>

          {/* Playing & Reneging */}
          <section className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
              Card rankings, following, and reneging
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">Plain-suit aces</span>
                <select
                  value={rules.plainAcesHigh ? 'high' : 'low'}
                  onChange={(e) => update('plainAcesHigh', e.target.value === 'high')}
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value="high">Plain aces high (baseline)</option>
                  <option value="low">Plain aces as ones (A♦ lowest; black A below J)</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">Plain-suit lead rule</span>
                <select
                  value={rules.plainFollowPolicy}
                  onChange={(e) =>
                    update(
                      'plainFollowPolicy',
                      e.target.value as AuctionHouseRules['plainFollowPolicy']
                    )
                  }
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value="follow_or_trump">Follow led suit or play trump (baseline)</option>
                  <option value="any_card">Allow any card on a plain lead</option>
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="block text-sm font-semibold text-[#241913]">
                  Legal reneging privilege on trump leads
                </span>
                <select
                  value={rules.renegingPolicy}
                  onChange={(e) =>
                    update(
                      'renegingPolicy',
                      e.target.value as AuctionHouseRules['renegingPolicy']
                    )
                  }
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value="top_three">Top three trumps: 5, Jack, and A♥ (baseline)</option>
                  <option value="five_and_jack">Only 5 and Jack of trump</option>
                  <option value="five_only">Only the 5 of trump</option>
                  <option value="none">No reneging allowed</option>
                </select>
              </label>
            </div>
          </section>

          {/* Scoring & Endgame */}
          <section className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
              Scoring and endgame
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">
                  No trump played in deal
                </span>
                <select
                  value={rules.noTrumpBonusPolicy}
                  onChange={(e) =>
                    update(
                      'noTrumpBonusPolicy',
                      e.target.value as AuctionHouseRules['noTrumpBonusPolicy']
                    )
                  }
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value="no_bonus_25">No bonus awarded — 25 points total (baseline)</option>
                  <option value="last_hand_winner_30">Award bonus to last hand winner (30 pts)</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">
                  Defensive score lock threshold
                </span>
                <select
                  value={rules.endgameLockThreshold === null ? 'off' : String(rules.endgameLockThreshold)}
                  onChange={(e) =>
                    update(
                      'endgameLockThreshold',
                      e.target.value === 'off' ? null : Number(e.target.value)
                    )
                  }
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value="100">Locked from 100 (baseline)</option>
                  <option value="90">Locked from 90</option>
                  <option value="105">Locked from 105</option>
                  <option value="off">No defensive lock</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">
                  Minimum bid once at lock threshold
                </span>
                <select
                  value={rules.endgameMinBid === null ? 'off' : String(rules.endgameMinBid)}
                  onChange={(e) =>
                    update(
                      'endgameMinBid',
                      e.target.value === 'off' ? null : Number(e.target.value)
                    )
                  }
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value="20">Minimum 20 (baseline)</option>
                  <option value="15">No extra minimum (15 allowed)</option>
                  <option value="off">Disabled</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-sm font-semibold text-[#241913]">Target game score</span>
                <select
                  value={rules.targetScore}
                  onChange={(e) => update('targetScore', Number(e.target.value))}
                  className="touch-target mt-1.5 w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                >
                  <option value={120}>120 (Auction 120s)</option>
                  <option value={110}>110</option>
                  <option value={60}>60 (quick family match)</option>
                </select>
              </label>
            </div>

            <div className="pt-2 border-t border-[#3B261B]/10">
              <label className="flex items-center gap-3 cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={rules.thirtyForSixty}
                  onChange={(e) => update('thirtyForSixty', e.target.checked)}
                  className="w-5 h-5 accent-[#1B3B2B]"
                />
                <span className="text-sm text-[#241913]">
                  <strong>30 for 60</strong> — winning all five hands on a bid of 30 scores +60
                  (lower-bid sweeps score the normal deal total)
                </span>
              </label>
            </div>
          </section>
        </div>

        <p className="mt-6 text-xs text-[#5D4A3C]">
          Baseline defaults: {DEFAULT_HOUSE_RULES.kittySize}-card kitty · bids 15/20/25/30 · dealer’s
          “mine” · trump before kitty · plain aces high · top three reneging · 30 for 60 · lock &amp;
          min 20 from 100.
        </p>
      </div>
    </main>
  );
};
