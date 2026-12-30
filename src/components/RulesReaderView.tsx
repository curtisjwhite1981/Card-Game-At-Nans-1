import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AUCTION_RULE_SECTIONS, AUCTION_RULES_META, RuleEntry } from '../game/auction120s/rulesDocument';
import { Suit, SUIT_META } from '../game/types';
import { PlayingCardView } from './PlayingCard';

const STATUS_LABELS: Record<NonNullable<RuleEntry['status']>, { label: string; className: string }> = {
  confirmed: { label: 'Confirmed table rule', className: 'text-[#1B3B2B] font-semibold' },
  selected: { label: 'Provisional baseline', className: 'text-[#5D4A3C]' },
  proposed: { label: 'Proposed procedure', className: 'text-[#5D4A3C]' },
  to_confirm: { label: 'Decision required', className: 'text-[#9F2A22] font-semibold' },
};

const TRUMP_CHARTS: { suit: Suit; label: string; cards: { rank: string; suit: Suit }[] }[] = [
  {
    suit: 'spades',
    label: 'Spades trump (11 cards)',
    cards: [
      { rank: '5', suit: 'spades' },
      { rank: 'J', suit: 'spades' },
      { rank: 'A', suit: 'hearts' },
      { rank: 'A', suit: 'spades' },
      { rank: 'K', suit: 'spades' },
      { rank: 'Q', suit: 'spades' },
      { rank: '2', suit: 'spades' },
      { rank: '3', suit: 'spades' },
      { rank: '4', suit: 'spades' },
      { rank: '6', suit: 'spades' },
      { rank: '7', suit: 'spades' },
    ],
  },
  {
    suit: 'clubs',
    label: 'Clubs trump (11 cards)',
    cards: [
      { rank: '5', suit: 'clubs' },
      { rank: 'J', suit: 'clubs' },
      { rank: 'A', suit: 'hearts' },
      { rank: 'A', suit: 'clubs' },
      { rank: 'K', suit: 'clubs' },
      { rank: 'Q', suit: 'clubs' },
      { rank: '2', suit: 'clubs' },
      { rank: '3', suit: 'clubs' },
      { rank: '4', suit: 'clubs' },
      { rank: '6', suit: 'clubs' },
      { rank: '7', suit: 'clubs' },
    ],
  },
  {
    suit: 'diamonds',
    label: 'Diamonds trump (11 cards)',
    cards: [
      { rank: '5', suit: 'diamonds' },
      { rank: 'J', suit: 'diamonds' },
      { rank: 'A', suit: 'hearts' },
      { rank: 'A', suit: 'diamonds' },
      { rank: 'K', suit: 'diamonds' },
      { rank: 'Q', suit: 'diamonds' },
      { rank: '10', suit: 'diamonds' },
      { rank: '9', suit: 'diamonds' },
      { rank: '8', suit: 'diamonds' },
      { rank: '7', suit: 'diamonds' },
      { rank: '6', suit: 'diamonds' },
    ],
  },
  {
    suit: 'hearts',
    label: 'Hearts trump (10 cards)',
    cards: [
      { rank: '5', suit: 'hearts' },
      { rank: 'J', suit: 'hearts' },
      { rank: 'A', suit: 'hearts' },
      { rank: 'K', suit: 'hearts' },
      { rank: 'Q', suit: 'hearts' },
      { rank: '10', suit: 'hearts' },
      { rank: '9', suit: 'hearts' },
      { rank: '8', suit: 'hearts' },
      { rank: '7', suit: 'hearts' },
      { rank: '6', suit: 'hearts' },
    ],
  },
];

const EXCLUDED_DISPLAY: { rank: string; suit: Suit }[] = [
  { rank: '2', suit: 'hearts' },
  { rank: '3', suit: 'hearts' },
  { rank: '4', suit: 'hearts' },
  { rank: '2', suit: 'diamonds' },
  { rank: '3', suit: 'diamonds' },
  { rank: '4', suit: 'diamonds' },
  { rank: '8', suit: 'clubs' },
  { rank: '9', suit: 'clubs' },
  { rank: '10', suit: 'clubs' },
  { rank: '8', suit: 'spades' },
  { rank: '9', suit: 'spades' },
  { rank: '10', suit: 'spades' },
];

export const RulesReaderView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'confirmed' | 'to_confirm'>('all');

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AUCTION_RULE_SECTIONS.map((section) => {
      const rules = section.rules.filter((rule) => {
        if (filterMode === 'confirmed' && rule.status !== 'confirmed') return false;
        if (filterMode === 'to_confirm' && rule.status !== 'to_confirm') return false;
        if (!q) return true;
        return (
          rule.heading.toLowerCase().includes(q) ||
          rule.text.toLowerCase().includes(q) ||
          rule.number.toLowerCase().includes(q) ||
          section.title.toLowerCase().includes(q)
        );
      });
      return { ...section, rules };
    }).filter((s) => s.rules.length > 0);
  }, [query, filterMode]);

  return (
    <main className="min-h-[calc(100vh-4rem)] beadboard-surface py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="pb-8 border-b border-[#3B261B]/15">
          <p className="text-sm text-[#5D4A3C]">{AUCTION_RULES_META.revision}</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#241913]">
            {AUCTION_RULES_META.title} rule book
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#5D4A3C]">
            {AUCTION_RULES_META.intro}
          </p>

          {/* Search & filter controls */}
          <div className="mt-6 flex flex-col md:flex-row md:items-center gap-3">
            <label className="relative flex-1 max-w-md">
              <span className="sr-only">Search Auction 120s rules</span>
              <Search
                className="w-4 h-4 text-[#5D4A3C] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search rules (e.g. mine, reneging, kitty)..."
                className="touch-target w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] pl-10 pr-4 py-2 text-sm text-[#241913] placeholder:text-[#7A6655]"
              />
            </label>

            <div className="inline-flex rounded-lg bg-[#EAE0CC] p-1 gap-1 self-start">
              {(
                [
                  { id: 'all', label: 'All rules' },
                  { id: 'confirmed', label: 'Confirmed' },
                  { id: 'to_confirm', label: 'Decisions needed' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilterMode(opt.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap transition-colors ${
                    filterMode === opt.id
                      ? 'bg-[#FFFDF8] text-[#1B3B2B] shadow-sm font-semibold'
                      : 'text-[#5D4A3C] hover:text-[#241913]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8 lg:gap-12">
          {/* Section jump navigation */}
          <aside className="lg:sticky lg:top-20 self-start">
            <h2 className="text-xs font-semibold tracking-wider text-[#5D4A3C] uppercase mb-3">
              Sections
            </h2>
            <nav aria-label="Rule sections" className="flex flex-wrap lg:flex-col gap-1">
              {AUCTION_RULE_SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#rule-${sec.id}`}
                  className="px-3 py-2 rounded-md text-xs sm:text-sm text-[#5D4A3C] hover:text-[#1B3B2B] hover:bg-[#EAE0CC]/70 transition-colors"
                >
                  {sec.title}
                </a>
              ))}
            </nav>
          </aside>

          {/* Main rule sections */}
          <div className="space-y-12 max-w-4xl">
            {filteredSections.length === 0 ? (
              <div className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-8 text-center">
                <p className="font-display text-lg font-semibold text-[#241913]">
                  No matching rules found
                </p>
                <p className="mt-1 text-sm text-[#5D4A3C]">
                  Try clearing your search term or switching back to “All rules”.
                </p>
              </div>
            ) : (
              filteredSections.map((section) => (
                <section
                  key={section.id}
                  id={`rule-${section.id}`}
                  className="scroll-mt-24 pb-8 border-b border-[#3B261B]/15 last:border-b-0"
                >
                  <h2 className="font-display text-2xl font-semibold text-[#1B3B2B] tracking-tight">
                    {section.title}
                  </h2>

                  <ol className="mt-5 space-y-5">
                    {section.rules.map((rule) => {
                      const statusMeta = rule.status ? STATUS_LABELS[rule.status] : null;
                      return (
                        <li
                          key={rule.number}
                          className={`rounded-xl p-5 border ${
                            rule.status === 'to_confirm'
                              ? 'bg-[#FDF4F2] border-[#9F2A22]/30'
                              : rule.status === 'confirmed'
                                ? 'bg-[#F2F7F3] border-[#1B3B2B]/25'
                                : 'bg-[#FCF8EE] border-[#3B261B]/12'
                          }`}
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="font-display text-lg font-semibold text-[#241913]">
                              <span className="font-mono-tabular text-sm text-[#5D4A3C] mr-2.5">
                                {rule.number}
                              </span>
                              {rule.heading}
                            </h3>
                            {statusMeta && (
                              <span className={`text-xs ${statusMeta.className}`}>
                                {statusMeta.label}
                              </span>
                            )}
                          </div>
                          <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#3B2D23]">
                            {rule.text}
                          </p>
                        </li>
                      );
                    })}
                  </ol>

                  {/* Visual card rankings chart inside CARD RANKINGS section */}
                  {section.id === 'card-rankings' && filterMode === 'all' && !query && (
                    <div className="mt-8 space-y-6">
                      <div className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-5">
                        <h3 className="font-display text-lg font-semibold text-[#241913]">
                          Visual trump orders (strongest first)
                        </h3>
                        <div className="mt-4 space-y-5">
                          {TRUMP_CHARTS.map((chart) => (
                            <div key={chart.suit}>
                              <p
                                className={`text-sm font-semibold mb-2 ${
                                  SUIT_META[chart.suit].isRed ? 'text-[#9F2A22]' : 'text-[#1B3B2B]'
                                }`}
                              >
                                {chart.label}
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {chart.cards.map((c) => (
                                  <PlayingCardView
                                    key={`${chart.suit}-${c.suit}-${c.rank}`}
                                    card={{ id: `${c.suit}-${c.rank}`, suit: c.suit, rank: c.rank as never }}
                                    trump={chart.suit}
                                    size="xs"
                                  />
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#9F2A22]/25 bg-[#FDF4F2] p-5">
                        <h3 className="font-display text-lg font-semibold text-[#241913]">
                          12 cards removed before every game
                        </h3>
                        <p className="mt-1 text-sm text-[#5D4A3C]">
                          Keep these twelve low cards out throughout the entire game, including any
                          reshuffle.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {EXCLUDED_DISPLAY.map((c) => (
                            <PlayingCardView
                              key={`ex-${c.suit}-${c.rank}`}
                              card={{ id: `${c.suit}-${c.rank}`, suit: c.suit, rank: c.rank as never }}
                              size="xs"
                              dimmed
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
