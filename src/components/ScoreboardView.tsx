import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Crown,
  Edit3,
  Flag,
  Sparkles,
  Table2,
  Undo2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { STANDARD_ROUNDS, computeStandings, getRoundInfo } from '../engine/rules.ts';
import type { GameRecord, Player, PlayerRoundEntry, RoundNumber } from '../engine/types.ts';
import { triggerTapHaptic } from '../utils/haptics.ts';
import { CardPickerSheet } from './CardPickerSheet.tsx';
import { PLAYER_COLOR_STYLES, formatOrdinal } from './uiTokens.ts';

interface ScoreboardViewProps {
  game: GameRecord;
  canUndo: boolean;
  onUndo: () => void;
  onBackHome: () => void;
  onOpenRules: () => void;
  onSaveRound: (round: RoundNumber, entries: Record<string, Omit<PlayerRoundEntry, 'points'>>) => void;
  onEndGame: () => void;
}

export function ScoreboardView({
  game,
  canUndo,
  onUndo,
  onBackHome,
  onOpenRules,
  onSaveRound,
  onEndGame,
}: ScoreboardViewProps) {
  const [activeTab, setActiveTab] = useState<'score' | 'matrix'>('score');
  const [isEndConfirmOpen, setIsEndConfirmOpen] = useState(false);
  const [draftEntries, setDraftEntries] = useState<
    Record<string, Omit<PlayerRoundEntry, 'points'>>
  >({});
  const [pickerTarget, setPickerTarget] = useState<{
    player: Player;
    round: RoundNumber;
    initialEntry?: PlayerRoundEntry;
  } | null>(null);

  const standings = useMemo(() => computeStandings(game), [game]);
  const currentRoundInfo = useMemo(() => getRoundInfo(game.currentRound), [game.currentRound]);

  const activePlayers = useMemo(() => {
    if (game.currentRound !== 12) return standings;
    // In tiebreaker round, highlight all players (or those tied at top)
    return standings;
  }, [game.currentRound, standings]);

  const scoredCount = activePlayers.filter((s) => Boolean(draftEntries[s.player.id])).length;
  const allScored = scoredCount === activePlayers.length;

  const handleQuickWentOut = (playerId: string) => {
    triggerTapHaptic();
    setDraftEntries((prev) => ({
      ...prev,
      [playerId]: {
        playerId,
        wentOut: true,
        cards: [],
        manualPoints: null,
      },
    }));
  };

  const handlePickerSave = (entry: Omit<PlayerRoundEntry, 'points'>) => {
    if (!pickerTarget) return;

    if (pickerTarget.round !== game.currentRound || game.rounds[pickerTarget.round]) {
      // Editing an already-saved past round
      const existingRound = game.rounds[pickerTarget.round];
      if (existingRound) {
        const updatedEntries: Record<string, Omit<PlayerRoundEntry, 'points'>> = {};
        for (const [pid, rec] of Object.entries(existingRound.entries)) {
          updatedEntries[pid] = {
            playerId: rec.playerId,
            wentOut: rec.wentOut,
            cards: rec.cards,
            manualPoints: rec.manualPoints,
          };
        }
        updatedEntries[entry.playerId] = entry;
        onSaveRound(pickerTarget.round, updatedEntries);
      }
    } else {
      // Updating current round draft
      setDraftEntries((prev) => ({
        ...prev,
        [entry.playerId]: entry,
      }));
    }

    setPickerTarget(null);
  };

  const handleSubmitRound = () => {
    if (!allScored) return;
    triggerTapHaptic();
    onSaveRound(game.currentRound, draftEntries);
    setDraftEntries({});
  };

  const roundsToShow: RoundNumber[] = game.hasTiebreaker
    ? [...STANDARD_ROUNDS, 12]
    : [...STANDARD_ROUNDS];

  return (
    <div className="min-h-[100dvh] w-full max-w-3xl mx-auto flex flex-col pb-28">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 bg-[#220A38]/90 backdrop-blur-md border-b border-purple-400/20 px-4 sm:px-6 safe-pt pb-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="p-2 -ml-2 rounded-xl hover:bg-white/10 text-slate-200 transition"
            aria-label="Back to saved games"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 min-w-0 text-center">
            <h1 className="text-sm font-bold text-white truncate">{game.title}</h1>
            <p className="text-[11px] text-purple-200/75">
              {game.players.length} Players • Lowest Score Wins
            </p>
          </div>

          <div className="flex items-center gap-1">
            {canUndo && (
              <button
                type="button"
                onClick={onUndo}
                className="p-2 rounded-xl hover:bg-white/10 text-amber-300 transition"
                aria-label="Undo last round"
                title="Undo last round"
              >
                <Undo2 className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={onOpenRules}
              className="p-2 rounded-xl hover:bg-white/10 text-slate-200 transition"
              aria-label="Quick rules"
            >
              <BookOpen className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setIsEndConfirmOpen(true)}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-red-500/20 border border-white/10 text-xs font-bold text-slate-200 hover:text-red-200 flex items-center gap-1 transition"
              aria-label="End Game"
            >
              <Flag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">End Game</span>
            </button>
          </div>
        </div>

        {/* Round & Wild Card Banner */}
        <div className="mt-3 rounded-2xl bg-gradient-to-r from-purple-900/90 via-purple-800/80 to-purple-900/90 border border-amber-400/35 px-4 py-2.5 flex items-center justify-between shadow-inner">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-200">
              {currentRoundInfo.isTiebreaker
                ? 'Sudden Death'
                : `Round ${currentRoundInfo.round} of 11`}
            </span>
            <p className="text-base font-black text-white leading-tight">
              {currentRoundInfo.cardsDealt} Cards Dealt
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-amber-400 text-purple-950 font-black text-xs flex items-center gap-1.5 shadow">
              <Sparkles className="w-3.5 h-3.5" />
              {currentRoundInfo.wildRank}s Wild (20)
            </div>
          </div>
        </div>

        {/* View Switcher */}
        <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-black/30 p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab('score')}
            className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              activeTab === 'score'
                ? 'bg-purple-600 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            Score {currentRoundInfo.shortLabel}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('matrix')}
            className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              activeTab === 'matrix'
                ? 'bg-purple-600 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            Scorecard Matrix
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 pt-4">
        {activeTab === 'score' ? (
          <div className="space-y-2.5">
            {activePlayers.map((standing) => {
              const { player } = standing;
              const draft = draftEntries[player.id];
              const colorStyle = PLAYER_COLOR_STYLES[player.color];

              // Preview draft points if entered
              let draftPoints: number | null = null;
              if (draft) {
                if (draft.wentOut) {
                  draftPoints = 0;
                } else if (draft.manualPoints !== null) {
                  draftPoints = draft.manualPoints;
                } else {
                  draftPoints = draft.cards.reduce((sum, c) => {
                    if (c === 'JOKER') return sum + 50;
                    if (c === currentRoundInfo.wildRank) return sum + 20;
                    if (c === 'J') return sum + 11;
                    if (c === 'Q') return sum + 12;
                    if (c === 'K') return sum + 13;
                    return sum + Number(c);
                  }, 0);
                }
              }

              return (
                <div
                  key={player.id}
                  className={`rounded-2xl border p-3.5 transition ${
                    draft
                      ? 'bg-white/10 border-emerald-400/40'
                      : 'bg-white/6 border-white/12'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    {/* Left: Rank & Player Info */}
                    <button
                      type="button"
                      onClick={() =>
                        setPickerTarget({
                          player,
                          round: game.currentRound,
                          initialEntry: draft
                            ? { ...draft, points: draftPoints ?? 0 }
                            : undefined,
                        })
                      }
                      className="flex items-center gap-3 flex-1 min-w-0 text-left"
                    >
                      <span
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center text-xs font-black shrink-0 ${
                          standing.rank === 1
                            ? 'bg-amber-400/20 border-amber-400/50 text-amber-300'
                            : colorStyle.badge
                        }`}
                      >
                        {formatOrdinal(standing.rank)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white truncate">{player.name}</span>
                          {standing.rank === 1 && standing.roundsPlayed > 0 && (
                            <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-slate-300">
                          Total:{' '}
                          <strong className="text-white">{standing.totalScore}</strong>
                          {draftPoints !== null && (
                            <span className="text-amber-300 font-semibold">
                              {' '}
                              → {standing.totalScore + draftPoints}
                            </span>
                          )}
                        </p>
                      </div>
                    </button>

                    {/* Right: Quick Out or Score Hand */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleQuickWentOut(player.id)}
                        className={`px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                          draft?.wentOut
                            ? 'bg-emerald-500 text-emerald-950 shadow'
                            : 'bg-white/10 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-400/25'
                        }`}
                      >
                        Out (0)
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setPickerTarget({
                            player,
                            round: game.currentRound,
                            initialEntry: draft
                              ? { ...draft, points: draftPoints ?? 0 }
                              : undefined,
                          })
                        }
                        className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                          draft && !draft.wentOut
                            ? 'bg-amber-400 text-purple-950 shadow'
                            : 'bg-purple-600/80 hover:bg-purple-500 text-white'
                        }`}
                      >
                        {draft && !draft.wentOut ? `+${draftPoints}` : 'Score'}
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Scorecard Matrix View (Tap any past round cell to edit) */
          <div className="rounded-2xl bg-black/30 border border-purple-400/20 overflow-hidden">
            <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between text-xs text-purple-200">
              <span>Tap any scored cell to edit</span>
              <span className="text-slate-400">Lowest wins</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5 text-slate-300">
                    <th className="py-2.5 px-3 font-bold sticky left-0 bg-[#220A38] z-10">
                      Player
                    </th>
                    {roundsToShow.map((r) => {
                      const info = getRoundInfo(r);
                      return (
                        <th key={r} className="py-2.5 px-2.5 text-center font-semibold">
                          <div>{info.shortLabel}</div>
                          <div className="text-[10px] text-amber-300/80">{info.wildRank}</div>
                        </th>
                      );
                    })}
                    <th className="py-2.5 px-3 text-right font-bold text-amber-300">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((s) => (
                    <tr key={s.player.id} className="border-b border-white/5 last:border-none">
                      <td className="py-2.5 px-3 font-semibold text-white sticky left-0 bg-[#1B082D] z-10 whitespace-nowrap">
                        {s.player.name}
                      </td>
                      {roundsToShow.map((r) => {
                        const score = s.roundScores[r];
                        const roundRec = game.rounds[r];
                        const entry = roundRec?.entries[s.player.id];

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
                                className={`w-9 h-8 rounded-lg font-bold transition hover:ring-1 hover:ring-amber-300 ${
                                  entry.wentOut
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-white/5 text-slate-200'
                                }`}
                              >
                                {score}
                              </button>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="py-2.5 px-3 text-right font-black text-amber-300">
                        {s.totalScore}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Sticky Submit Round Bar */}
      {activeTab === 'score' && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-[#1A082B]/95 backdrop-blur-md border-t border-purple-400/20 px-4 pt-3 safe-pb">
          <div className="max-w-3xl mx-auto">
            <button
              type="button"
              disabled={!allScored}
              onClick={handleSubmitRound}
              className={`w-full py-3.5 px-5 rounded-2xl font-black text-base flex items-center justify-center gap-2 transition shadow-lg ${
                allScored
                  ? 'bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-purple-950'
                  : 'bg-white/10 text-slate-400 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-5 h-5" />
              {allScored
                ? game.currentRound === 11 || game.currentRound === 12
                  ? 'Finish Game & Crown Winner'
                  : `Complete ${currentRoundInfo.label} →`
                : `Score All Players (${scoredCount}/${activePlayers.length})`}
            </button>
          </div>
        </div>
      )}

      {/* Card Picker Sheet */}
      {pickerTarget && (
        <CardPickerSheet
          key={`${pickerTarget.player.id}-${pickerTarget.round}`}
          isOpen={true}
          player={pickerTarget.player}
          round={pickerTarget.round}
          initialEntry={pickerTarget.initialEntry}
          onClose={() => setPickerTarget(null)}
          onSave={handlePickerSave}
        />
      )}

      {/* End Game Early Confirmation Modal */}
      {isEndConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="end-game-title"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#240D3A] border border-purple-400/25 shadow-2xl p-5 text-slate-100 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-400/30 flex items-center justify-center shrink-0">
                <Flag className="w-5 h-5 text-red-300" />
              </div>
              <div>
                <h2 id="end-game-title" className="text-base font-bold text-white">
                  End Game Early?
                </h2>
                <p className="text-xs text-slate-300">
                  Remaining rounds will be marked as skipped.
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              The current leader will be crowned the winner and this game will be saved to your
              Past Games.
            </p>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsEndConfirmOpen(false)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-bold text-slate-200 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEndConfirmOpen(false);
                  onEndGame();
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-purple-950 text-sm font-black shadow transition"
              >
                End Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
