import {
  BookOpen,
  Clock,
  Crown,
  History,
  Play,
  Plus,
  Trash2,
  Trophy,
} from 'lucide-react';
import { computeStandings, getRoundInfo } from '../engine/rules.ts';
import type { GameRecord } from '../engine/types.ts';
import { FIVE_SUITS, formatRelativeDate } from './uiTokens.ts';

interface HomeViewProps {
  games: GameRecord[];
  onNewGame: () => void;
  onSelectGame: (gameId: string) => void;
  onDeleteGame: (gameId: string) => void;
  onOpenRules: () => void;
}

export function HomeView({
  games,
  onNewGame,
  onSelectGame,
  onDeleteGame,
  onOpenRules,
}: HomeViewProps) {
  const activeGames = games.filter((g) => g.status === 'active');
  const completedGames = games.filter((g) => g.status === 'completed');

  return (
    <div className="min-h-[100dvh] w-full max-w-3xl mx-auto px-4 sm:px-6 safe-pt safe-pb-lg flex flex-col gap-6">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Crown className="w-6 h-6 text-purple-950" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white leading-tight">
              Five Crowns
            </h1>
            <div className="flex items-center gap-1.5 text-xs text-purple-200/80">
              <span>Scorekeeper</span>
              <span className="opacity-40">•</span>
              <span className="flex items-center gap-1">
                {FIVE_SUITS.map((s) => (
                  <span key={s.name} className={s.colorClass} aria-hidden="true">
                    {s.symbol}
                  </span>
                ))}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenRules}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-purple-100 transition"
        >
          <BookOpen className="w-4 h-4 text-amber-300" />
          Scoring Rules
        </button>
      </header>

      {/* Primary CTA */}
      <button
        type="button"
        onClick={onNewGame}
        className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-300 hover:from-amber-300 hover:to-amber-200 active:scale-[0.99] text-purple-950 font-black text-base shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition"
      >
        <Plus className="w-5 h-5 stroke-[2.75]" />
        Start New Game
      </button>

      {/* Active / Saved Games */}
      <section aria-labelledby="active-games-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="active-games-heading"
            className="text-xs font-bold uppercase tracking-wider text-purple-200/80 flex items-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5 text-amber-300" />
            In-Progress Games ({activeGames.length})
          </h2>
        </div>

        {activeGames.length === 0 ? (
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5 text-center text-sm text-slate-400">
            No active games right now. Tap <strong>Start New Game</strong> to deal Round 1!
          </div>
        ) : (
          <div className="space-y-2.5">
            {activeGames.map((game) => {
              const roundInfo = getRoundInfo(game.currentRound);
              const standings = computeStandings(game);
              const leader = standings[0];

              return (
                <div
                  key={game.id}
                  className="rounded-2xl bg-white/8 hover:bg-white/12 border border-purple-300/20 p-4 transition flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelectGame(game.id)}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-400/35 text-amber-300 text-[11px] font-bold">
                        {roundInfo.label} • {roundInfo.wildRank}s Wild
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeDate(game.updatedAt)}
                      </span>
                    </div>
                    <h3 className="font-bold text-white truncate">{game.title}</h3>
                    <p className="text-xs text-slate-300 mt-0.5 truncate">
                      {game.players.length} players • Leading:{' '}
                      <span className="text-emerald-300 font-semibold">
                        {leader?.player.name} ({leader?.totalScore})
                      </span>
                    </p>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectGame(game.id)}
                      className="p-2.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 transition"
                      aria-label={`Resume ${game.title}`}
                    >
                      <Play className="w-4 h-4 fill-current" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteGame(game.id)}
                      className="p-2.5 rounded-xl hover:bg-red-500/20 text-slate-400 hover:text-red-300 transition"
                      aria-label={`Delete ${game.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Past Games Archive */}
      <section aria-labelledby="past-games-heading" className="space-y-3">
        <h2
          id="past-games-heading"
          className="text-xs font-bold uppercase tracking-wider text-purple-200/80 flex items-center gap-1.5"
        >
          <History className="w-3.5 h-3.5 text-purple-300" />
          Past Games ({completedGames.length})
        </h2>

        {completedGames.length === 0 ? (
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5 text-center text-sm text-slate-400">
            Completed 11-round games are saved here so you can look back at final scores and stats.
          </div>
        ) : (
          <div className="space-y-2.5">
            {completedGames.map((game) => {
              const standings = computeStandings(game);
              const winners = standings.filter((s) => game.winnerIds.includes(s.player.id));
              const winnerLabel = winners.map((w) => w.player.name).join(' & ');

              return (
                <div
                  key={game.id}
                  className="rounded-2xl bg-white/6 hover:bg-white/10 border border-white/10 p-4 transition flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelectGame(game.id)}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                        <Trophy className="w-3 h-3" />
                        Winner: {winnerLabel || standings[0]?.player.name} (
                        {winners[0]?.totalScore ?? standings[0]?.totalScore} pts)
                      </span>
                      <span className="text-[11px] text-slate-400">
                        • {formatRelativeDate(game.completedAt ?? game.updatedAt)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-white truncate">{game.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                      {standings
                        .map((s) => `${s.player.name}: ${s.totalScore}`)
                        .join(' • ')}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteGame(game.id)}
                    className="p-2.5 rounded-xl hover:bg-red-500/20 text-slate-400 hover:text-red-300 transition"
                    aria-label={`Delete ${game.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
