import { ArrowLeft, Award, Crown, RotateCcw, Swords, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  STANDARD_ROUNDS,
  computeGameStats,
  computeStandings,
  getRoundInfo,
} from '../engine/rules.ts';
import type { GameRecord, Player, PlayerRoundEntry, RoundNumber } from '../engine/types.ts';
import { CardPickerSheet } from './CardPickerSheet.tsx';
import { formatOrdinal } from './uiTokens.ts';

interface GameSummaryViewProps {
  game: GameRecord;
  onBackHome: () => void;
  onPlayAgainSamePlayers: () => void;
  onStartTiebreaker: () => void;
  onEditRound: (
    round: RoundNumber,
    entries: Record<string, Omit<PlayerRoundEntry, 'points'>>,
  ) => void;
}

export function GameSummaryView({
  game,
  onBackHome,
  onPlayAgainSamePlayers,
  onStartTiebreaker,
  onEditRound,
}: GameSummaryViewProps) {
  const [pickerTarget, setPickerTarget] = useState<{
    player: Player;
    round: RoundNumber;
    initialEntry: PlayerRoundEntry;
  } | null>(null);

  const standings = useMemo(() => computeStandings(game), [game]);
  const stats = useMemo(() => computeGameStats(game), [game]);
  const winners = standings.filter((s) => game.winnerIds.includes(s.player.id));
  const isTied = winners.length > 1;
  const roundsToShow: RoundNumber[] = game.hasTiebreaker
    ? [...STANDARD_ROUNDS, 12]
    : [...STANDARD_ROUNDS];

  const handleEditSave = (entry: Omit<PlayerRoundEntry, 'points'>) => {
    if (!pickerTarget) return;
    const roundRec = game.rounds[pickerTarget.round];
    if (!roundRec) return;

    const updatedEntries: Record<string, Omit<PlayerRoundEntry, 'points'>> = {};
    for (const [pid, rec] of Object.entries(roundRec.entries)) {
      updatedEntries[pid] = {
        playerId: rec.playerId,
        wentOut: rec.wentOut,
        cards: rec.cards,
        manualPoints: rec.manualPoints,
      };
    }
    updatedEntries[entry.playerId] = entry;
    onEditRound(pickerTarget.round, updatedEntries);
    setPickerTarget(null);
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-3xl mx-auto px-4 sm:px-6 safe-pt safe-pb-lg space-y-6">
      {/* Top Bar */}
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 px-3 py-2 -ml-2 rounded-xl hover:bg-white/10 text-sm font-semibold text-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          All Games
        </button>
        <span className="text-xs font-semibold text-purple-200/75">{game.title}</span>
      </header>

      {/* Winner Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-amber-400/25 via-purple-800/60 to-purple-950/90 border border-amber-400/40 p-6 text-center shadow-2xl">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30 mb-3">
          <Trophy className="w-9 h-9 text-purple-950" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
          {isTied ? 'Shared Crown!' : 'Five Crowns Champion'}
        </p>
        <h1 className="text-2xl font-black text-white mt-1">
          {winners.map((w) => w.player.name).join(' & ')}
        </h1>
        <p className="text-sm text-amber-200 font-semibold mt-1">
          Final Score: {winners[0]?.totalScore ?? 0} points
        </p>

        {isTied && !game.hasTiebreaker && (
          <button
            type="button"
            onClick={onStartTiebreaker}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-purple-950 font-bold text-xs shadow transition"
          >
            <Swords className="w-4 h-4" />
            Play 6-Card Tiebreaker (6s Wild)
          </button>
        )}
      </section>

      {/* Final Standings */}
      <section className="space-y-2.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-purple-200/80">
          Final Standings
        </h2>
        {standings.map((s) => (
          <div
            key={s.player.id}
            className={`rounded-2xl border p-3.5 flex items-center justify-between ${
              s.rank === 1
                ? 'bg-amber-400/15 border-amber-400/40'
                : 'bg-white/6 border-white/10'
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black ${
                  s.rank === 1
                    ? 'bg-amber-400 text-purple-950'
                    : 'bg-white/10 text-slate-200'
                }`}
              >
                {formatOrdinal(s.rank)}
              </span>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-white">{s.player.name}</span>
                  {s.rank === 1 && <Crown className="w-4 h-4 text-amber-300" />}
                </div>
                <p className="text-xs text-slate-300">
                  Went out {s.wentOutCount} {s.wentOutCount === 1 ? 'time' : 'times'}
                </p>
              </div>
            </div>
            <span className="text-xl font-black text-white">{s.totalScore}</span>
          </div>
        ))}
      </section>

      {/* Post-Game Highlights */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-white/6 border border-white/10 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-1">
            <Award className="w-3.5 h-3.5" /> Most Went Out
          </div>
          <p className="text-sm font-bold text-white">
            {stats.mostWentOut
              ? `${stats.mostWentOut.playerNames.join(', ')} (${stats.mostWentOut.count}×)`
              : '—'}
          </p>
        </div>

        <div className="rounded-2xl bg-white/6 border border-white/10 p-3.5">
          <div className="text-xs font-semibold text-purple-200 mb-1">Highest Single Round</div>
          <p className="text-sm font-bold text-white">
            {stats.highestSingleRound
              ? `${stats.highestSingleRound.playerName} (${stats.highestSingleRound.points} in R${stats.highestSingleRound.round})`
              : '—'}
          </p>
        </div>
      </section>

      {/* Round Matrix */}
      <section className="rounded-2xl bg-black/30 border border-purple-400/20 overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-white/10 text-xs font-semibold text-purple-200">
          Round-by-Round History (Tap any cell to adjust)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-slate-300">
                <th className="py-2 px-3 font-bold sticky left-0 bg-[#220A38] z-10">Player</th>
                {roundsToShow.map((r) => (
                  <th key={r} className="py-2 px-2 text-center font-semibold">
                    {getRoundInfo(r).shortLabel}
                  </th>
                ))}
                <th className="py-2 px-3 text-right font-bold text-amber-300">Total</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((s) => (
                <tr key={s.player.id} className="border-b border-white/5 last:border-none">
                  <td className="py-2 px-3 font-semibold text-white sticky left-0 bg-[#1B082D] z-10 whitespace-nowrap">
                    {s.player.name}
                  </td>
                  {roundsToShow.map((r) => {
                    const score = s.roundScores[r];
                    const entry = game.rounds[r]?.entries[s.player.id];
                    return (
                      <td key={r} className="py-1.5 px-1 text-center">
                        {score !== null && entry ? (
                          <button
                            type="button"
                            onClick={() =>
                              setPickerTarget({
                                player: s.player,
                                round: r,
                                initialEntry: entry,
                              })
                            }
                            className={`w-8 h-7 rounded-md font-bold ${
                              entry.wentOut
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-white/5 text-slate-200'
                            }`}
                          >
                            {score}
                          </button>
                        ) : (
                          <span className="text-slate-500 text-[10px]" title="Skipped">
                            Skip
                          </span>
                        )}
                      </td>
                    );
                  })}
                  <td className="py-2 px-3 text-right font-black text-amber-300">
                    {s.totalScore}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onPlayAgainSamePlayers}
          className="flex-1 py-3.5 px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-purple-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition"
        >
          <RotateCcw className="w-4 h-4" />
          Play Again
        </button>
        <button
          type="button"
          onClick={onBackHome}
          className="py-3.5 px-5 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm transition"
        >
          Home
        </button>
      </div>

      {pickerTarget && (
        <CardPickerSheet
          key={`${pickerTarget.player.id}-${pickerTarget.round}`}
          isOpen={true}
          player={pickerTarget.player}
          round={pickerTarget.round}
          initialEntry={pickerTarget.initialEntry}
          onClose={() => setPickerTarget(null)}
          onSave={handleEditSave}
        />
      )}
    </div>
  );
}
