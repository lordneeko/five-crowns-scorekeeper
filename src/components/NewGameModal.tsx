import { Plus, Trash2, Users, X } from 'lucide-react';
import { useState } from 'react';
import { STANDARD_ROUNDS, getRoundInfo } from '../engine/rules.ts';
import type { RoundNumber } from '../engine/types.ts';

interface NewGameModalProps {
  isOpen: boolean;
  initialPlayerNames?: string[];
  onClose: () => void;
  onStartGame: (params: {
    title: string;
    playerNames: string[];
    startingRound: RoundNumber;
  }) => void;
}

export function NewGameModal({
  isOpen,
  initialPlayerNames,
  onClose,
  onStartGame,
}: NewGameModalProps) {
  const [title, setTitle] = useState('');
  const [players, setPlayers] = useState<string[]>(
    initialPlayerNames && initialPlayerNames.length >= 2
      ? initialPlayerNames
      : ['Player 1', 'Player 2'],
  );
  const [startingRound, setStartingRound] = useState<RoundNumber>(1);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddPlayer = () => {
    setPlayers((prev) => [...prev, `Player ${prev.length + 1}`]);
  };

  const handleRemovePlayer = (index: number) => {
    if (players.length <= 2) return;
    setPlayers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleNameChange = (index: number, value: string) => {
    setPlayers((prev) => prev.map((p, i) => (i === index ? value : p)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = players.map((p) => p.trim()).filter((p) => p.length > 0);
    if (cleaned.length < 2) {
      setError('Please enter at least 2 player names.');
      return;
    }
    setError(null);
    onStartGame({
      title: title.trim(),
      playerNames: cleaned,
      startingRound,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-game-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#240D3A] border border-purple-400/25 shadow-2xl px-5 pt-5 safe-pb text-slate-100"
      >
        <div className="flex items-center justify-between pb-3 border-b border-purple-400/20">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-400" />
            <h2 id="new-game-title" className="text-lg font-bold text-white">
              New Five Crowns Game
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-slate-300"
            aria-label="Close new game setup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="game-title-input" className="block text-xs font-semibold text-purple-200 mb-1">
              Game Name (Optional)
            </label>
            <input
              id="game-title-input"
              type="text"
              maxLength={60}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Friday Game Night"
              className="w-full rounded-xl bg-black/30 border border-purple-400/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-purple-200">
                Players ({players.length})
              </span>
              <button
                type="button"
                onClick={handleAddPlayer}
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200 px-2 py-1 rounded-lg bg-amber-400/10"
              >
                <Plus className="w-3.5 h-3.5" /> Add Player
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {players.map((name, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 text-center text-xs font-bold text-slate-400">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    maxLength={32}
                    value={name}
                    onChange={(e) => handleNameChange(idx, e.target.value)}
                    placeholder={`Player ${idx + 1}`}
                    aria-label={`Player ${idx + 1} name`}
                    className="flex-1 rounded-xl bg-black/30 border border-purple-400/25 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  {players.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePlayer(idx)}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                      aria-label={`Remove player ${idx + 1}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="starting-round-select"
              className="block text-xs font-semibold text-purple-200 mb-1"
            >
              Starting Round
            </label>
            <select
              id="starting-round-select"
              value={startingRound}
              onChange={(e) => setStartingRound(Number(e.target.value) as RoundNumber)}
              className="w-full rounded-xl bg-black/30 border border-purple-400/30 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
            >
              {STANDARD_ROUNDS.map((r) => {
                const info = getRoundInfo(r);
                return (
                  <option key={r} value={r} className="bg-[#240D3A]">
                    {info.label} — {info.cardsDealt} cards ({info.wildRank}s wild)
                  </option>
                );
              })}
            </select>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-300 bg-red-500/15 border border-red-400/30 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="mt-5 w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-purple-950 font-bold text-base shadow-lg transition"
        >
          Start Game
        </button>
      </form>
    </div>
  );
}
