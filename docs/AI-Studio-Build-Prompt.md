START OF AI STUDIO BUILD PROMPT

PROJECT: 04 Card Game At Nans
Build a polished, playable family card-game collection set around an old-fashioned Newfoundland kitchen table. Continue the supplied starter if available. Deliver working code and verify it; do not stop at a mockup.

1. APP IDENTITY AND SOURCE OF TRUTH
Use the exact display name “04 Card Game At Nans”. This is the current game folder name, 04_Card_Game_At_Nans, with every underscore replaced by a space. Retain “04”; do not change the name to Auction 120s or silently add an apostrophe.
Game folders are maintained in the owner’s private Drive; use the six-game registry listed below.
Auction rules: docs/Auction-120s-Rules-Rev03.txt (included below).
The rule text is included below because private Drive URLs may not be readable in this environment. Treat it as a snapshot, not live synchronization. Direct user corrections override general published variants. Keep confirmed rules separate from provisional defaults.

2. GAMES TO INCLUDE
Create one attractive home screen from which all six games can be selected, in this order:
1) Auction 120s — folder 01_Auction_120s.
2) Bitch — folder 02_Bitch.
3) Crazy 8s — folder 03_Crazy_8s.
4) Crazy 8 Countdowns — folder 04_Crazy_8_Countdowns.
5) Scat — folder 05_Scat.
6) 45s — folder 06_45s.
At inspection on 29 December 2026, only Auction 120s contained a rule document. The other five folders were empty. Include all six entries immediately, with useful rule-collection pages where rules are missing. Never pretend that a placeholder is playable. Do not assume that Bitch means Hearts, or infer the Countdown progression, Scat knock rules, or 45s format from their names. Request a concise rule summary for each before implementing its engine. The final product should support all six; build Auction 120s first while those answers are collected.

3. LOOK AND FEEL
The setting is Nan’s Newfoundland kitchen from roughly the 1960s–1980s: a worn honey-coloured wooden table, simple chairs, warm pendant light, cream beadboard, lace curtains, an enamel wood stove and kettle, a floral teacup, subtle red-and-cream gingham, and cool coastal dusk through the window. Make it welcoming, modest and lived-in. Use the supplied original kitchen artwork, public/kitchen.webp, if available. Keep the playable tabletop clear and controls readable.
Use cream, deep forest green, walnut brown, soft amber and restrained red. Pair warm serif headings with clear sans-serif controls. Avoid casino styling, neon, poker chips, cash imagery, caricatures and distracting decorations. Do not assume family members’ identities or imitate real voices.
Use English that feels natural, including “Pull up a chair”. Keep regional expressions restrained.
The app emblem/home-screen icon is a fan of the five highest cards WHEN SPADES ARE TRUMP: 5♠, J♠, A♥, A♠, K♠, strongest first. A♥ is intentional. Do not use a poker royal flush or five spades: the third card is the ace of hearts. Draw ranks and suits exactly using SVG or HTML; verify card labels. Use the supplied SVG and 192px/512px PNG icons if present. Maintain recognizable corners at small sizes.

4. PLATFORMS AND INTERACTION
Prioritize iPad Safari in portrait and landscape, then phones and desktop. Provide large touch targets (at least 44px), high contrast, readable cards, keyboard operation, visible focus, screen-reader names for cards and suits, reduced-motion support, and no interaction that depends on hover.
Make it an installable PWA with the exact display name, manifest, home-screen icons, and offline app assets. It must work offline after the first successful online load. Explain Add to Home Screen without claiming App Store publication.
Never expose private opponents’ cards. Keep the user’s cards large and selectable; make selected cards distinct without relying on colour alone. Show turn, dealer, bidder, trump, bid, hand number, team scores and last hand. Highlight legal cards and explain illegal choices briefly.
Provide Home, New game, Resume, Rules, House rules, Scores, Help, and Settings. Warn before clearing an active game; allow exporting score history. Save after every meaningful action and restore the exact phase after reload.
No payment, advertising, wagering, tracking, mandatory accounts or Gemini API key is required. Offline computer players should be ordinary game logic. Do not add music. Optional future sound effects must be user-controlled and work with iPad’s user-gesture requirements; default to a silent, functional build.

5. AUCTION 120s: CONFIRMED FAMILY RULES
Call each round of four played cards a HAND, not the conventional term used by many published rulebooks. Call the five-hand sequence a DEAL so the rules remain unambiguous.
In bidding the calls are a numbered bid, “pass”, or, for the dealer matching the standing bid, “mine”. The interface must never label that dealer action “hold”.
Use 40 cards, not 52. Before the game remove 2♥, 3♥, 4♥; 2♦, 3♦, 4♦; 8♣, 9♣, 10♣; 8♠, 9♠, 10♠. Keep these twelve cards excluded throughout the game, including any reshuffle.
Partners sit opposite. Use the exact trump and plain-suit orders in the appended rule snapshot. A♥ is always trump. With hearts trump there are ten trumps; with another suit trump there are eleven.

6. PROVISIONAL CHOICES AND THE DRAW SHORTAGE
The current rules propose a four-card concealed kitty, bids 15/20/25/30, dealer’s “mine”, trump before kitty inspection, up to five discards, player left of bidder leading, plain aces high, three privileged trumps, 30 for 60, defensive score lock from 100 and minimum bid 20 from 100. These are editable presets, not all confirmed family rules.
A mandatory unresolved decision is replacement stock: 40 - 20 dealt - 4 kitty = 16 stock cards, while four players discarding five could require 20 replacements.
Before enabling a complete digital deal, require an explicit setup choice for that shortage policy. Offer clearly described alternatives such as a per-player discard cap compatible with the stock, or replenishing stock from eligible thrown cards. If recycling is selected, specify when eligible discards enter the pile and prevent any excluded low cards returning. Do not quietly choose a policy, silently reduce draws, manufacture cards or duplicate a card.
Keep rules immutable during an active game; changed settings apply to the next game. Save the rules preset alongside the game and score record.

7. GAME ENGINE AND COMPUTER PLAY
Separate pure game rules from rendering. Use a game registry so each of the six games can have its own deck, setup, phases, legal actions, winner and score calculation. Sharing a card renderer must not force every game to use Auction 120s’ 40-card deck.
For Auction implement explicit phases: setup, shuffle/deal, bidding, trump selection, kitty selection, discard/draw, playing, hand collection, deal scoring and game over.
Handle the dealer saying “mine”, raises and passes, and all-pass deals exactly as the chosen preset specifies.
Validate every action against current phase, acting player, card ownership and selected rules. Preserve unique card IDs and conserve all 40 cards across player cards, kitty, stock, played hands and discards.
When a plain suit is led, the proposed preset requires following that suit or trumping, and permits trumping even while holding that suit. When void, a player may discard rather than trump. When trump is led, follow unless legal reneging applies.
Reneging depends on the ORIGINAL LEAD, not the strongest card later added. Ordinary trump in your cards forces you to play some trump even if a top card is otherwise protected. There is no compulsory overtrump.
First playable mode: one human with a computer partner against two computer opponents. Bots receive only their own cards and public information. Never pass all hidden cards to the decision function. Provide reasonable transparent heuristics and difficulty choices; do not claim sophisticated AI without implementing it.
Keep local pass-and-play optional. Online multiplayer is a later feature requiring a real authoritative server, room lifecycle and reconnection handling; do not simulate networking or expose secrets in the client.

8. COUNTING, SCORE PAD AND RULE READER
Five points per won hand plus five for the highest trump actually played during the deal. Normally 30 points exist. The current no-trump-played preset awards no bonus, leaving 25.
A successful bidding team scores all points captured, not just the bid. A failed bid subtracts the bid; captured points do not also score. Allow negatives.
30 for 60 applies only to a successful bid of 30 when enabled. A lower-bid sweep does not earn 60.
Implement the selected minimum bid and endgame score-lock options consistently. Award game only after the deal is settled. Show a clear breakdown: each side’s won hands, bonus, captured points, bid, made/down, change and total.
Retain the existing manual score pad for real-card play. It must validate totals, support undo, names, exports and persistence independently of digital play.
The Rules screen follows the document sections: OVERVIEW, DEALING, BIDDING, PRE PLAY, CARD RANKINGS, PLAYING, RENEGING, COUNTING, RECORDING SCORE, WINNING THE GAME, OPTIONS, ERRORS/CONDUCT/DISPUTES, SOURCES. Keep rules numbered and easy to navigate. Mark unresolved choices plainly, outside ordinary gameplay controls where possible.

9. EXISTING STARTER AND GITHUB
The prepared starter contains a responsive six-game lobby, original kitchen background, exact card icon, bundled Auction rules, pure rules helpers with tests, a functioning manual score pad, local rule notes and offline cache. It does NOT yet implement a complete digital game, bots or the other five engines.
Continue this structure if it is supplied. It uses plain browser ES modules, HTML, CSS and a small Node development/build script, with no runtime dependency or API key. A framework migration is optional only if it improves maintainability; do not discard working features or tests.
Repository: https://github.com/curtisjwhite1981/Card-Game-At-Nans . Continue this existing project. Do not add files to unrelated repositories. The repository is public; keep private Drive identifiers and credentials out of commits.
The user created this repository and authorized uploading the starter through the GitHub connector. Inspect the existing source before making changes.
Include source, assets, current rules snapshot, this prompt, README, test commands and build commands. Never commit credentials or publish private Drive data publicly. Do not deploy a website or claim a live URL without a successful authorized deployment.

10. ACCEPTANCE TESTS
Verify all six menu entries and the exact app name and icon.
Test 40 unique cards; each suit has ten; all twelve excluded cards stay absent.
Test every trump order, A♥ effective suit, red/black ranking, both plain-ace presets, and all legal-play/reneging edge cases.
Test “mine”, bidding order, minimum bids, dealer ties, raises, all-pass handling and bid-30 rules.
Test every draw-shortage choice with adversarial discard requests; never exhaust or duplicate cards.
Test made/missed bids, negative scores, 30 for 60 on/off, 25-point no-trump deals, defensive score lock, bid minimum from 100, winner priority and score undo.
Use deterministic seeded scenarios to check all phases and reload at each phase. Seeded test shuffles are for correctness, not assertions of anti-cheating security.
Run complete games against computer players and verify no illegal action, hidden-card leak or deadlock. Check offline launch, refreshed saved game, invalid stored data, denied storage, iPad touch, small phones, desktop keyboard and reduced motion.
Report what works, what remains unimplemented, tests actually run and rule choices still awaiting answers. Do not present selectable placeholders as finished games.

11. DELIVERY ORDER
First preserve and polish the complete six-game lobby and working score pad.
Next implement and verify Auction 120s, requiring the unresolved stock policy choice in setup.
Then gather the five missing house-rule documents and add each engine behind its registry entry.
Finish with installable/offline checks and a clean GitHub commit. Provide concise instructions for running and continuing the project.
If a rule answer is missing, continue all independent work and present only the specific missing decisions.

APPENDIX: CURRENT AUCTION 120s RULE SNAPSHOT (REV 03)
The following text is the current reference, including explicitly provisional rules. It supplements the confirmed user rules above rather than replacing them.

Auction 120s
Comprehensive numbered rules and house-rule options | Rev 03 | 29 December 2026
Terminology follows your table: each round of four played cards is a hand; the full five-hand sequence is a deal. The dealer says “mine” to match a bid. Use a 40-card deck with the three lowest cards in each suit removed before play. Other rule choices remain provisional. References are linked at the end.
OVERVIEW
Status and scope: These rules cover four-player Newfoundland Auction 120s. The terms “hand,” dealer’s “mine,” and the 40-card deck are confirmed for your table. Other selected options and proposed procedures remain for review.
Names: Auction 120s belongs to the Auction Forty-Fives family. The target of 120 distinguishes it from related games played to 25, 45 or 110. [S1]
Players and seating: Four people form two fixed partnerships. Partners sit opposite; opponents alternate around the table.
Deck and score: Use 40 cards without jokers. Before the game, remove the three lowest cards from each suit: 2♥, 3♥, 4♥; 2♦, 3♦, 4♦; 8♣, 9♣, 10♣; and 8♠, 9♠, 10♠. These removals follow the card rankings used below and leave ten cards in each suit. Keep the 12 removed cards out for the entire game. Start each partnership’s score at zero.
Goal: Win hands, meet your partnership’s bids, and reach at least 120 under the endgame rules below. Exceeding 120 is allowed; an exact finish is unnecessary.
Vocabulary: A hand is one round in which each player plays one card. A deal includes the bidding, replacement cards and five hands. “Your cards” means the cards you are holding. The kitty is the bidder’s extra cards; the stock is the undealt pack.
Other player counts: Two-player, cut-throat and six-player versions exist, but need separate seating, draw and scoring rules. Do not apply this four-player procedure unchanged.
DEALING
Preparation — proposed procedure: Choose the first dealer by agreement or a random draw. The dealer shuffles; the player on the right cuts. Subsequent deals move clockwise.
Initial deal — selected option: Give everyone five cards in packets of three, then two. Deal a separate four-card kitty face down. Keep the remaining 16 cards as stock. The four-card kitty remains a proposed option. [S2]
Hidden information: Keep hands, kitty, stock and discards concealed. Nobody may inspect the kitty before the successful bidder reaches the permitted pickup stage.
BIDDING
Bidding order: Start with the player on the dealer’s left and continue clockwise. Bid a number or pass; do not announce the proposed trump suit during the auction.
Permitted bids — selected option: Bid 15, 20, 25 or 30. A bid promises partnership points, not points that the bidder must earn alone.
Raising: Normally exceed the standing bid. Passing withdraws you from that auction under this proposed procedure.
Dealer’s “mine”: On the dealer’s turn, the dealer may bid a higher number, pass, or say “mine” to take the standing bid at the same value. The displaced bidder may raise or pass. The dealer may say “mine” again at the higher value or pass. Saying “mine” to 30 ends the auction.
“Mine” example: You bid 20; the dealer says “mine.” You may raise to 25 or pass. If you raise, the dealer may say “mine” at 25 or let you have the bid.
All-pass deal — proposed default: If everybody passes, cancel the deal without scoring. The same dealer reshuffles and deals again.
High bids and card ownership — selected option: No particular card is required to bid. The rule requiring a 5 for a bid of 25 or 30 is an optional restriction, not part of this baseline.
PRE PLAY
Naming trump: The successful bidder names hearts, diamonds, clubs or spades before seeing the kitty. That suit stays trump throughout the deal.
Kitty pickup — proposed procedure: Add the four kitty cards to the bidder’s five. Reduce the nine cards to five by discarding four face down; then use the normal discard-and-draw stage if desired.
Drawing: Beginning left of the dealer, each player may discard zero through five cards. Restore each player to five cards from the stock. The bidder participates too. [S3]
Replacement order — proposed procedure: Finish each player’s replacement before moving clockwise. Deal replacement cards in packets of no more than three.
Replacement-stock limit — to confirm: The 40-card deck leaves 16 stock cards after four players receive five cards and a four-card kitty is set aside. Allowing everyone to throw all five could require 20 replacements. Confirm whether thrown cards are shuffled back in when needed or discards are limited; do not assume the stock is always sufficient. Keep the 12 removed low cards out of play.
Card-count check: Before the opening lead, each player must have five cards. No cards remain available from the kitty once the bidder’s selection is complete.
CARD RANKINGS
Trump ranking: The five of trump ranks first, the jack of trump second, and A♥ third. Any trump defeats every non-trump. [S4]
Ace of hearts: A♥ always belongs to trump for play and following suit. When another suit is trump, it does not count as a heart. Hearts as trump contain 10 cards; other trump suits contain 11.
Spades trump, strongest first: 5♠, J♠, A♥, A♠, K♠, Q♠, 2♠, 3♠, 4♠, 6♠, 7♠.
Clubs trump, strongest first: 5♣, J♣, A♥, A♣, K♣, Q♣, 2♣, 3♣, 4♣, 6♣, 7♣.
Diamonds trump, strongest first: 5♦, J♦, A♥, A♦, K♦, Q♦, 10♦, 9♦, 8♦, 7♦, 6♦.
Hearts trump, strongest first: 5♥, J♥, A♥, K♥, Q♥, 10♥, 9♥, 8♥, 7♥, 6♥.
Plain-suit aces — selected option: Use aces high outside trump, except A♥ remains trump. Other published rules treat non-trump aces as ones. Do not mix the two systems.
Plain clubs: A♣, K♣, Q♣, J♣, 2♣, 3♣, 4♣, 5♣, 6♣, 7♣.
Plain spades: A♠, K♠, Q♠, J♠, 2♠, 3♠, 4♠, 5♠, 6♠, 7♠.
Plain diamonds: A♦, K♦, Q♦, J♦, 10♦, 9♦, 8♦, 7♦, 6♦, 5♦.
Plain hearts: K♥, Q♥, J♥, 10♥, 9♥, 8♥, 7♥, 6♥, 5♥.
Rank reminder: Among number cards, higher red cards win and lower black cards win. The trump 5 is already at the top, so it never appears again among the low trumps.
PLAYING
Opening lead — selected option: The player on the successful bidder’s left leads first. Thereafter, each hand’s winner leads the next. [S5]
Turn order: Play clockwise, one card each. Complete all five hands before settling the bid and checking the game result.
Winning a hand: Highest trump wins if any trump appears. Otherwise, highest card of the suit originally led wins. An unrelated plain suit cannot win.
Plain-suit lead — selected option: Follow the suit led or play trump. Trumping is permitted even when you hold the led suit. If you have neither the led suit nor trump, play anything.
Void in a plain suit: If you have no card of the led plain suit, you may discard another plain card instead of trumping. Trumping is optional.
Trump lead: Play a trump if you hold one, subject to the legal reneging privilege below. If no trump is required, play any plain card.
No compulsory overtrump: When required to play trump, choose any trump. You need not beat the current winner or your partner.
Played card and hand review — proposed procedure: An intentionally exposed card in your turn is committed. Collect completed hands face down; review only the most recent hand before the next lead.
RENEGING
Legal reneging: The top three trumps may be withheld against a lower trump lead, provided you hold no other trump that obliges you to follow. This privilege differs from illegally failing to follow. [S6]
The 5’s privilege: You may withhold the trump 5 against any trump lead when all your other trumps, if any, are also privileged against that lead.
The jack’s privilege: You may withhold the trump jack against a lower trump lead, but a trump 5 lead removes that privilege.
A♥ privilege: You may withhold A♥ against a lower trump lead, but not against a lead of the trump 5 or jack.
Ordinary trump present: Holding a protected top trump does not excuse following when you also hold an ordinary trump. You must play a trump, although you may choose the protected one.
Which card matters: Reneging is determined by the original lead, not a higher trump added later. A later 5 does not remove a privilege established by a low trump lead.
Reneging example: Spades are trump. Holding only J♠ as trump, you may discard a club on a 7♠ lead. On a 5♠ lead, you must play J♠.
Second example: Holding 5♠ and A♠ on a 7♠ lead, you must play a trump because A♠ is unprotected. Either trump is legal.
COUNTING
Hand points: Each hand earns five points. Award another five to the partnership playing the highest trump actually played during the deal. Normally 30 points are available per deal. [S7]
Absent top cards: The bonus is not reserved for the 5. If it never appears, the next-highest trump actually played earns the bonus.
No-trump-played exception — selected option: If no trump is played anywhere in the five hands, award no bonus: only 25 points exist for the deal. Some implementations use a different fallback; agree before play.
Making the bid: If the bidder’s partnership earns at least its bid, add all points it earned, rather than merely the bid.
Missing the bid: Subtract the bid from the bidder’s partnership score. Add none of its captured points. Negative scores are allowed.
Opponents’ points: Add what the non-bidding partnership earned, unless the endgame scoring restriction below applies.
Scoring example: Bid 20 and earn 25: add 25; opponents add five. Bid 25 and earn 20: subtract 25; opponents add ten.
30 for 60 — selected option: A bid of 30 requires all five hands. Success adds 60; failure subtracts 30. It is not a separate raise above 30. [S8]
Unbid sweep: Winning all five hands on a lower bid scores the normal deal total, not 60.
RECORDING SCORE
Scorekeeping — proposed procedure: Record starting scores, bidder, bid, trump, points captured, bonus, any set and finishing scores. Both partnerships verify the entry before the next deal.
WINNING THE GAME
Near-game restriction — selected option: A partnership starting a deal at 100 or more may score positively only by winning the auction and making its bid. Defensive hands still prevent the opponents from making theirs.
Endgame minimum — selected option: At 100 or more, the minimum permitted bid is 20. You may still pass. A failed bid reduces your score normally.
Winning: After settling the deal, a partnership with at least 120 wins if eligible under the endgame restriction. If both sides qualify simultaneously under a chosen alternative, give priority to the successful bidding side.
OPTIONS
House-rule option: Use a three-card kitty, four-card kitty, exposed teaser, or no kitty. Specify when the kitty is dealt and whether trump is called before inspection. [S9]
House-rule option: Let the bidder lead first instead of the player to the bidder’s left. Some tables require a trump opening on a bid of 30.
House-rule option: Set minimum bidding at 20; remove the dealer’s right to say “mine”; or force the dealer to bid 15 after everyone passes. These are separate choices.
House-rule option: Limit discards to four, allow all five, or impose another limit. Define whether the bidder can draw again after selecting from the kitty. With the 40-card deck, also specify what happens if the 16-card stock runs out.
House-rule option: Allow any card on a plain-suit lead, instead of requiring the led suit or trump. This substantially changes legal play.
House-rule option: Treat plain aces as ones: in the 40-card deck, diamonds rank K, Q, J, 10, 9, 8, 7, 6, 5, A; clubs/spades rank K, Q, J, A, 2, 3, 4, 5, 6, 7. The trump rankings and the cards removed before the game remain unchanged.
House-rule option: Allow reneging for all top three, only 5 and jack, only the 5, or none. Confirm A♥ treatment explicitly.
House-rule option: Remove 30 for 60; require an explicit special declaration; or allow special higher bids when below zero. Do not add these to ordinary bidding without agreement.
House-rule option: Use a scoring lock at 90, 100 or 105; a cap at 115; or a requirement to bid on the winning deal. A past successful bid and a bid on the final deal are different conditions.
House-rule option: Some tables require the bidder to hold a 5 before bidding 25 or 30. Specify whether it must be the eventual trump 5.
House-rule option: Dealer “robbing the pack” permits selected replacements instead of a blind draw. It is a major dealer advantage and is disabled in the proposed baseline.
Table-rule checklist: Confirm kitty; minimum bid; dealer’s “mine”; all-pass procedure; trump-call timing; discard limit and replacement-stock shortage; opening leader; plain-ace ranking; following plain suits; reneging; bonus fallback; 30 for 60; endgame; penalties.
Baseline recap: Four players; 40-card deck with the lowest three cards of each suit removed; four-card concealed kitty; bids 15–30; dealer may say “mine”; trump before kitty; discard up to five subject to the replacement-stock rule still to be confirmed; left of bidder leads; plain aces high; follow plain suit or trump; three privileged trumps; 30 for 60; scoring lock and minimum 20 from 100.
ERRORS, CONDUCT AND DISPUTES
Misdeal — proposed procedure: Before bidding, a wrong initial card count, accidental face-up deal or broken dealing sequence voids the deal. The same dealer redeals without scoring.
Wrong count after bidding — proposed procedure: Stop before the opening lead. Give additional stock cards to a player with too few; have the right-hand opponent remove excess cards blindly from a player with too many.
Illegal play — proposed procedure: Correct an error immediately if no later player has acted. Otherwise stop, establish the facts and apply an agreed penalty. Do not invent a penalty retrospectively.
Serious errors — decision required: Confirm consequences for an uncorrectable revoke, exposed high trump, wrong count discovered during play, or unauthorized kitty inspection. Published penalties vary; no universal penalty is asserted here.
Table conduct — proposed procedure: No card signals, revealing hands, tactical instructions or comments that disclose held cards. Ordinary legal bids and card choices may convey information naturally.
Disputes — proposed procedure: Pause before continuing. Apply the selected written option consistently; record any new agreement for later deals rather than silently changing the current rules.
SOURCES
Sources describe different tables and related games. The baseline combines selected options, while proposed procedures are editorial recommendations. Pagat’s Twenty-Five page supports shared following and reneging mechanics only. Your table’s terminology takes precedence over the terms used by these sources. The 40-card deck and low-card removals reflect your table’s rule; published 52-card descriptions do not override it.
S1: Pagat — Forty-Fives (game family)
S2: Jord.ca — Atlantic Canadian rules and alternatives
S3: Play 120s — Newfoundland table rules
S4: NewfieCards — full card rankings and table-specific rules
S5: Dave Barker — Auction Forty-Fives (archived; linked by Pagat)
S6: Pagat — Twenty-Five (shared following and reneging mechanics)
S7: Gambiter — Forty-fives (bonus and no-trump exception)
S8: Jerry Dow — Merrimack Valley rules and variations (archived)
S9: Auction 45s developer listing — configurable regional options



END OF AI STUDIO BUILD PROMPT

