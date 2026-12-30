import React from 'react';

export const HelpView: React.FC = () => {
  return (
    <main className="min-h-[calc(100vh-4rem)] beadboard-surface py-8 sm:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <header className="pb-6 border-b border-[#3B261B]/15">
          <p className="text-sm text-[#5D4A3C]">04 Card Game At Nans</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#241913]">
            Help &amp; quick guide
          </h1>
        </header>

        <section className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
            How to play Auction 120s here
          </h2>
          <ol className="space-y-2.5 text-sm sm:text-base leading-relaxed text-[#3B2D23] list-decimal list-inside">
            <li>
              On the setup screen, choose how your table handles the <strong>replacement-stock shortage</strong> (40 cards minus 20 dealt and a 4-card kitty leaves 16 stock cards).
            </li>
            <li>
              <strong>Bidding:</strong> Calls are a number (15, 20, 25, or 30), <strong>pass</strong>, or—when you are the dealer matching the standing bid—<strong>mine</strong>.
            </li>
            <li>
              <strong>Trump &amp; kitty:</strong> The bidder names trump before seeing the kitty, picks up the kitty, and discards back down to 5 cards.
            </li>
            <li>
              <strong>Discard &amp; draw:</strong> Starting left of the dealer, everyone may exchange cards from stock.
            </li>
            <li>
              <strong>Playing:</strong> Legal cards are outlined and selectable. If a card is dimmed, tapping it explains briefly why it cannot be played (including reneging rules based on the original lead).
            </li>
            <li>
              <strong>Scoring:</strong> 5 points per won hand plus 5 for the highest trump played in the deal (30 total, or 25 if no trump is played). Make your bid to score all captured points; miss it to go down by the bid.
            </li>
          </ol>
        </section>

        <section className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
            Add to Home Screen (iPad &amp; iPhone)
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#3B2D23]">
            This is a Progressive Web App — not an App Store app. Open it once in Safari while
            online, tap <strong>Share</strong>, then tap <strong>Add to Home Screen</strong>. Keep
            the name <strong>04 Card Game At Nans</strong>. After that first load, it launches right
            from your home screen even without Wi-Fi or cell service.
          </p>
        </section>

        <section className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
            Accessibility &amp; keyboard use
          </h2>
          <ul className="space-y-2 text-sm sm:text-base leading-relaxed text-[#3B2D23] list-disc list-inside">
            <li>Every card and suit has a full screen-reader name (for example, “Ace of Hearts (trump, always trump)”).</li>
            <li>Selected cards lift upward and display a checkmark badge, so selection never relies on colour alone.</li>
            <li>Use <strong>Tab</strong> and <strong>Enter / Space</strong> to move between cards and table buttons on desktop or external iPad keyboards.</li>
            <li>Animations automatically respect your device’s <em>Reduce Motion</em> setting.</li>
          </ul>
        </section>

        <section className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-6 space-y-2 text-sm leading-relaxed text-[#3B2D23]">
          <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
            Fairness &amp; privacy
          </h2>
          <p>
            Computer players only ever receive their own five cards and public table state (bids,
            played hands, and card counts). Hidden hands, the kitty, and the stock order are never
            passed to bot logic. No data leaves your device, and there are no accounts, ads,
            tracking, or wagering.
          </p>
        </section>
      </div>
    </main>
  );
};
