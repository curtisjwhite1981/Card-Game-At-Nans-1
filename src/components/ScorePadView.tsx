import React, { useState } from 'react';
import { Download, RotateCcw, Trash2, Undo2 } from 'lucide-react';
import { Suit, SUIT_META } from '../game/types';
import { DealSummary } from '../game/auction120s/types';

export interface ManualDealEntry {
  id: string;
  timestamp: string;
  bidderTeam: 0 | 1;
  bid: number;
  trump: Suit;
  team0Points: number;
  team1Points: number;
  thirtyForSixty: boolean;
  lockTeam0: boolean;
  lockTeam1: boolean;
  team0Delta: number;
  team1Delta: number;
  team0Total: number;
  team1Total: number;
  note: string;
}

export interface ManualScorePadState {
  teamNames: [string, string];
  playerNote: string;
  entries: ManualDealEntry[];
  thirtyForSixtyEnabled: boolean;
  endgameLockAt: number | null;
}

export const INITIAL_MANUAL_PAD: ManualScorePadState = {
  teamNames: ['Us', 'Them'],
  playerNote: '',
  entries: [],
  thirtyForSixtyEnabled: true,
  endgameLockAt: 100,
};

export interface DigitalGameRecord {
  id: string;
  finishedAt: string;
  teamNames: [string, string];
  finalScores: [number, number];
  winnerTeam: 0 | 1;
  dealsPlayed: number;
  stockPolicy: string;
  rulesSummary: string;
  deals: DealSummary[];
}

interface ScorePadViewProps {
  pad: ManualScorePadState;
  digitalHistory: DigitalGameRecord[];
  onUpdatePad: (next: ManualScorePadState) => void;
  onClearDigitalHistory: () => void;
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const ScorePadView: React.FC<ScorePadViewProps> = ({
  pad,
  digitalHistory,
  onUpdatePad,
  onClearDigitalHistory,
}) => {
  const [tab, setTab] = useState<'manual' | 'digital'>('manual');
  const [bidderTeam, setBidderTeam] = useState<0 | 1>(0);
  const [bid, setBid] = useState<number>(20);
  const [trump, setTrump] = useState<Suit>('spades');
  const [team0Pts, setTeam0Pts] = useState<string>('20');
  const [team1Pts, setTeam1Pts] = useState<string>('10');
  const [noTrumpPlayed, setNoTrumpPlayed] = useState(false);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const lastEntry = pad.entries[pad.entries.length - 1];
  const currentTotals: [number, number] = lastEntry
    ? [lastEntry.team0Total, lastEntry.team1Total]
    : [0, 0];

  const expectedTotal = noTrumpPlayed ? 25 : 30;

  const handleRecordDeal = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const p0 = Number(team0Pts);
    const p1 = Number(team1Pts);
    if (!Number.isFinite(p0) || !Number.isFinite(p1) || p0 < 0 || p1 < 0 || p0 % 5 !== 0 || p1 % 5 !== 0) {
      setFormError('Captured points must be multiples of 5 (0, 5, 10, 15, 20, 25, or 30).');
      return;
    }
    if (p0 + p1 !== expectedTotal) {
      setFormError(
        `Captured points must add up to ${expectedTotal} (${noTrumpPlayed ? 'no trump played deal' : 'five hands + 5-point trump bonus'}). Currently ${p0 + p1}.`
      );
      return;
    }

    const captured = [p0, p1] as const;
    const defTeam: 0 | 1 = bidderTeam === 0 ? 1 : 0;
    const bidMade = bid === 30 ? captured[bidderTeam] === expectedTotal : captured[bidderTeam] >= bid;
    const apply30for60 = bid === 30 && bidMade && pad.thirtyForSixtyEnabled;

    const lockTeam0 = pad.endgameLockAt !== null && currentTotals[0] >= pad.endgameLockAt && bidderTeam !== 0;
    const lockTeam1 = pad.endgameLockAt !== null && currentTotals[1] >= pad.endgameLockAt && bidderTeam !== 1;

    const deltas: [number, number] = [0, 0];
    deltas[bidderTeam] = bidMade ? (apply30for60 ? 60 : captured[bidderTeam]) : -bid;
    deltas[defTeam] = (defTeam === 0 ? lockTeam0 : lockTeam1) ? 0 : captured[defTeam];

    const newEntry: ManualDealEntry = {
      id: `m-${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
      bidderTeam,
      bid,
      trump,
      team0Points: p0,
      team1Points: p1,
      thirtyForSixty: apply30for60,
      lockTeam0,
      lockTeam1,
      team0Delta: deltas[0],
      team1Delta: deltas[1],
      team0Total: currentTotals[0] + deltas[0],
      team1Total: currentTotals[1] + deltas[1],
      note: note.trim(),
    };

    onUpdatePad({ ...pad, entries: [...pad.entries, newEntry] });
    setNote('');
    setNoTrumpPlayed(false);
  };

  const handleUndo = () => {
    if (pad.entries.length === 0) return;
    onUpdatePad({ ...pad, entries: pad.entries.slice(0, -1) });
  };

  const exportManualCSV = () => {
    const headers = [
      'Deal',
      'Date',
      'Bidder Team',
      'Bid',
      'Trump',
      `${pad.teamNames[0]} Captured`,
      `${pad.teamNames[1]} Captured`,
      `${pad.teamNames[0]} Change`,
      `${pad.teamNames[1]} Change`,
      `${pad.teamNames[0]} Total`,
      `${pad.teamNames[1]} Total`,
      'Note',
    ];
    const rows = pad.entries.map((e, i) => [
      i + 1,
      e.timestamp,
      pad.teamNames[e.bidderTeam],
      e.bid,
      e.trump,
      e.team0Points,
      e.team1Points,
      e.team0Delta,
      e.team1Delta,
      e.team0Total,
      e.team1Total,
      `"${e.note.replace(/"/g, '""')}"`,
    ]);
    downloadFile(
      '04-card-game-at-nans-score-pad.csv',
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n'),
      'text/csv;charset=utf-8'
    );
  };

  const exportJSON = () => {
    downloadFile(
      '04-card-game-at-nans-scores.json',
      JSON.stringify({ manualScorePad: pad, digitalHistory }, null, 2),
      'application/json'
    );
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] beadboard-surface py-8 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="pb-6 border-b border-[#3B261B]/15 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm text-[#5D4A3C]">04 Card Game At Nans · Saved offline</p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#241913]">
              Score pad &amp; history
            </h1>
          </div>

          <div className="inline-flex rounded-lg bg-[#EAE0CC] p-1 gap-1 self-start">
            <button
              type="button"
              onClick={() => setTab('manual')}
              className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                tab === 'manual'
                  ? 'bg-[#FFFDF8] text-[#1B3B2B] font-semibold shadow-sm'
                  : 'text-[#5D4A3C] hover:text-[#241913]'
              }`}
            >
              Real-card score pad
            </button>
            <button
              type="button"
              onClick={() => setTab('digital')}
              className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                tab === 'digital'
                  ? 'bg-[#FFFDF8] text-[#1B3B2B] font-semibold shadow-sm'
                  : 'text-[#5D4A3C] hover:text-[#241913]'
              }`}
            >
              Digital history ({digitalHistory.length})
            </button>
          </div>
        </header>

        {tab === 'manual' ? (
          <div className="mt-8 space-y-8">
            {/* Team names & running score */}
            <section className="rounded-xl border border-[#3B261B]/18 bg-[#FCF8EE] p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {([0, 1] as const).map((t) => (
                  <div key={t} className="flex flex-col">
                    <label className="text-xs font-semibold text-[#5D4A3C] mb-1">
                      Team {t + 1} name
                    </label>
                    <input
                      type="text"
                      value={pad.teamNames[t]}
                      onChange={(e) => {
                        const nextNames: [string, string] = [pad.teamNames[0], pad.teamNames[1]];
                        nextNames[t] = e.target.value;
                        onUpdatePad({ ...pad, teamNames: nextNames });
                      }}
                      className="touch-target rounded-lg border border-[#3B261B]/20 bg-[#FFFDF8] px-3 py-2 text-base font-semibold text-[#241913]"
                    />
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-display text-5xl font-bold tabular-nums text-[#1B3B2B]">
                        {currentTotals[t]}
                      </span>
                      <span className="text-sm text-[#5D4A3C]">points</span>
                      {pad.endgameLockAt !== null && currentTotals[t] >= pad.endgameLockAt && (
                        <span className="text-xs font-semibold text-[#9F2A22] ml-2">
                          Score locked ({pad.endgameLockAt}+)
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 pt-4 border-t border-[#3B261B]/12 flex flex-wrap items-center gap-4 text-sm text-[#5D4A3C]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pad.thirtyForSixtyEnabled}
                    onChange={(e) =>
                      onUpdatePad({ ...pad, thirtyForSixtyEnabled: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#1B3B2B]"
                  />
                  30 for 60 enabled
                </label>
                <label className="inline-flex items-center gap-2">
                  <span>Defensive lock:</span>
                  <select
                    value={pad.endgameLockAt === null ? 'off' : String(pad.endgameLockAt)}
                    onChange={(e) =>
                      onUpdatePad({
                        ...pad,
                        endgameLockAt: e.target.value === 'off' ? null : Number(e.target.value),
                      })
                    }
                    className="rounded border border-[#3B261B]/25 bg-[#FFFDF8] px-2 py-1 text-sm text-[#241913]"
                  >
                    <option value="100">From 100</option>
                    <option value="90">From 90</option>
                    <option value="105">From 105</option>
                    <option value="off">Off</option>
                  </select>
                </label>
              </div>
            </section>

            {/* Enter a real-card deal */}
            <form
              onSubmit={handleRecordDeal}
              className="rounded-xl border border-[#3B261B]/18 bg-[#FCF8EE] p-6 space-y-5"
            >
              <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
                Record deal #{pad.entries.length + 1}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="block text-xs font-semibold text-[#5D4A3C] mb-1">
                    Bidding team
                  </span>
                  <select
                    value={bidderTeam}
                    onChange={(e) => setBidderTeam(Number(e.target.value) as 0 | 1)}
                    className="touch-target w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                  >
                    <option value={0}>{pad.teamNames[0] || 'Team 1'}</option>
                    <option value={1}>{pad.teamNames[1] || 'Team 2'}</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold text-[#5D4A3C] mb-1">Bid</span>
                  <select
                    value={bid}
                    onChange={(e) => setBid(Number(e.target.value))}
                    className="touch-target w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm font-mono-tabular text-[#241913]"
                  >
                    <option value={15}>15</option>
                    <option value={20}>20</option>
                    <option value={25}>25</option>
                    <option value={30}>30</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold text-[#5D4A3C] mb-1">Trump suit</span>
                  <select
                    value={trump}
                    onChange={(e) => setTrump(e.target.value as Suit)}
                    className="touch-target w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913]"
                  >
                    {(['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]).map((s) => (
                      <option key={s} value={s}>
                        {SUIT_META[s].symbol} {SUIT_META[s].plural}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-xs font-semibold text-[#5D4A3C] mb-1">
                    {pad.teamNames[0] || 'Team 1'} captured points
                  </span>
                  <input
                    type="number"
                    step={5}
                    min={0}
                    max={expectedTotal}
                    value={team0Pts}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTeam0Pts(val);
                      const n = Number(val);
                      if (Number.isFinite(n) && n >= 0 && n <= expectedTotal) {
                        setTeam1Pts(String(expectedTotal - n));
                      }
                    }}
                    className="touch-target w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-base font-mono-tabular text-[#241913]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold text-[#5D4A3C] mb-1">
                    {pad.teamNames[1] || 'Team 2'} captured points
                  </span>
                  <input
                    type="number"
                    step={5}
                    min={0}
                    max={expectedTotal}
                    value={team1Pts}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTeam1Pts(val);
                      const n = Number(val);
                      if (Number.isFinite(n) && n >= 0 && n <= expectedTotal) {
                        setTeam0Pts(String(expectedTotal - n));
                      }
                    }}
                    className="touch-target w-full rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-3 py-2 text-base font-mono-tabular text-[#241913]"
                  />
                </label>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <label className="inline-flex items-center gap-2 text-sm text-[#241913] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noTrumpPlayed}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setNoTrumpPlayed(checked);
                      if (checked && Number(team0Pts) + Number(team1Pts) === 30) {
                        setTeam1Pts(String(Math.max(0, 25 - Number(team0Pts))));
                      }
                    }}
                    className="w-4 h-4 accent-[#1B3B2B]"
                  />
                  No trump played (25-point total, no bonus)
                </label>

                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional deal note"
                  className="touch-target flex-1 rounded-lg border border-[#3B261B]/20 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241913] placeholder:text-[#7A6655]"
                />
              </div>

              {formError && (
                <p role="alert" className="text-sm font-medium text-[#9F2A22]">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="touch-target rounded-lg bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-[#F6EFE2] hover:bg-[#28523D] transition-colors"
                >
                  Add deal to pad
                </button>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={pad.entries.length === 0}
                  className="touch-target inline-flex items-center gap-2 rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm font-medium text-[#241913] hover:bg-[#EFE4CE] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Undo2 className="w-4 h-4" aria-hidden="true" />
                  Undo last
                </button>
                <button
                  type="button"
                  onClick={exportManualCSV}
                  disabled={pad.entries.length === 0}
                  className="touch-target inline-flex items-center gap-2 rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm font-medium text-[#241913] hover:bg-[#EFE4CE] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={exportJSON}
                  className="touch-target inline-flex items-center gap-2 rounded-lg border border-[#3B261B]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm font-medium text-[#241913] hover:bg-[#EFE4CE]"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Export JSON
                </button>
                {confirmReset ? (
                  <div className="inline-flex items-center gap-2 ml-auto">
                    <span className="text-xs text-[#9F2A22] font-medium">Clear this pad?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdatePad({ ...pad, entries: [] });
                        setConfirmReset(false);
                      }}
                      className="touch-target rounded-lg bg-[#9F2A22] px-3 py-2 text-xs font-semibold text-white"
                    >
                      Yes, clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="touch-target rounded-lg border border-[#3B261B]/25 px-3 py-2 text-xs font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    disabled={pad.entries.length === 0}
                    className="touch-target inline-flex items-center gap-1.5 ml-auto text-sm text-[#9F2A22] hover:underline disabled:opacity-40"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    Reset pad
                  </button>
                )}
              </div>
            </form>

            {/* Score pad ledger table */}
            <section className="rounded-xl border border-[#3B261B]/18 bg-[#FFFDF8] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-[#EFE4CE] text-[#3B261B] text-xs font-semibold">
                    <tr>
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-4">Call</th>
                      <th className="py-3 px-4 text-right">{pad.teamNames[0] || 'Team 1'}</th>
                      <th className="py-3 px-4 text-right">{pad.teamNames[1] || 'Team 2'}</th>
                      <th className="py-3 px-4">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#3B261B]/10 font-mono-tabular">
                    {pad.entries.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-10 px-4 text-center font-sans text-[#5D4A3C]">
                          No deals recorded yet. Use the form above when playing with real cards.
                        </td>
                      </tr>
                    ) : (
                      pad.entries.map((entry, idx) => (
                        <tr key={entry.id} className="hover:bg-[#F9F3E6]">
                          <td className="py-3 px-4 text-[#5D4A3C]">{idx + 1}</td>
                          <td className="py-3 px-4 font-sans text-[#241913]">
                            {pad.teamNames[entry.bidderTeam]} bid {entry.bid}{' '}
                            <span className={SUIT_META[entry.trump].isRed ? 'text-[#9F2A22]' : ''}>
                              {SUIT_META[entry.trump].symbol}
                            </span>
                            {entry.thirtyForSixty ? ' (30 for 60)' : ''}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="text-xs text-[#5D4A3C] mr-2">
                              {entry.team0Delta >= 0 ? `+${entry.team0Delta}` : entry.team0Delta}
                            </span>
                            <span className="font-semibold text-[#1B3B2B]">{entry.team0Total}</span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="text-xs text-[#5D4A3C] mr-2">
                              {entry.team1Delta >= 0 ? `+${entry.team1Delta}` : entry.team1Delta}
                            </span>
                            <span className="font-semibold text-[#1B3B2B]">{entry.team1Total}</span>
                          </td>
                          <td className="py-3 px-4 font-sans text-xs text-[#5D4A3C]">
                            {entry.note || '—'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#5D4A3C]">
                Completed digital Auction 120s matches saved with the house rules used.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={exportJSON}
                  className="touch-target inline-flex items-center gap-2 rounded-lg border border-[#3B261B]/25 bg-[#FCF8EE] px-4 py-2 text-sm font-medium text-[#241913] hover:bg-[#EFE4CE]"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Export JSON
                </button>
                {digitalHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearDigitalHistory}
                    className="touch-target inline-flex items-center gap-2 rounded-lg border border-[#9F2A22]/30 px-3 py-2 text-sm font-medium text-[#9F2A22] hover:bg-[#FDF4F2]"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    Clear history
                  </button>
                )}
              </div>
            </div>

            {digitalHistory.length === 0 ? (
              <div className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-10 text-center text-[#5D4A3C]">
                No completed digital games yet. Finish an Auction 120s game to see its match record
                here.
              </div>
            ) : (
              digitalHistory
                .slice()
                .reverse()
                .map((rec) => (
                  <article
                    key={rec.id}
                    className="rounded-xl border border-[#3B261B]/15 bg-[#FCF8EE] p-5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-xl font-semibold text-[#1B3B2B]">
                        {rec.teamNames[rec.winnerTeam]} won
                      </h3>
                      <span className="text-xs text-[#5D4A3C] tabular-nums">
                        {new Date(rec.finishedAt).toLocaleDateString()} · {rec.dealsPlayed} deals
                      </span>
                    </div>
                    <p className="mt-2 font-mono-tabular text-base font-semibold text-[#241913]">
                      {rec.teamNames[0]} {rec.finalScores[0]} — {rec.teamNames[1]}{' '}
                      {rec.finalScores[1]}
                    </p>
                    <p className="mt-1 text-xs text-[#5D4A3C]">{rec.rulesSummary}</p>
                  </article>
                ))
            )}
          </div>
        )}
      </div>
    </main>
  );
};
