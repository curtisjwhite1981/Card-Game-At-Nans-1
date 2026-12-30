import React from 'react';

export const HelpView: React.FC = () => {
  return (
    <main className="min-h-[calc(100vh-4rem)] beadboard-surface py-8 sm:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <header className="pb-6 border-b border-[#3B261B]/15">
          <p className="text-sm text-[#5D4A3C]">Card Game At Nans</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#241913]">
            Help &amp; quick guide
          </h1>
        </header>

        <section className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">Using the game tables</h2>
          <ul className="list-disc list-inside text-sm leading-relaxed space-y-2"><li>Choose a game from Home. Each table has its own rules and feedback section.</li><li>Use Return to game after visiting Settings, Scores or Help.</li><li>Choose automatic or manual hand organization from the controls above your cards.</li><li>Enter player names in Settings. Your current game is saved independently from other games.</li></ul>
        </section>

        <section className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
            Add to Home Screen (iPad &amp; iPhone)
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#3B2D23]">
            This is a Progressive Web App — not an App Store app. Open it once in Safari while
            online, tap <strong>Share</strong>, then tap <strong>Add to Home Screen</strong>. Keep
            the name <strong>Card Game At Nans</strong>. After that first load, it launches right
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
            passed to bot logic. Feedback is sent only when you submit it, and there are no accounts, ads,
            tracking, or wagering.
          </p>
        </section>
      </div>
    </main>
  );
};
