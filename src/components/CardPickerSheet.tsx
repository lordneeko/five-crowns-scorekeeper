import { Check, Crown, Delete, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ALL_CARD_RANKS,
  calculateHandPoints,
  getCardPointValue,
  getRoundInfo,
  isCardWild,
} from '../engine/rules.ts';
import type { CardRank, Player, PlayerRoundEntry, RoundNumber } from '../engine/types.ts';
import { triggerTapHaptic } from '../utils/haptics.ts';

interface CardPickerSheetProps {
  isOpen: boolean;
  player: Player;
  round: RoundNumber;
  initialEntry?: PlayerRoundEntry;
  onClose: () => void;
  onSave: (entry: Omit<PlayerRoundEntry, 'points'>) => void;
}

export function CardPickerSheet({
  isOpen,
  player,
  round,
  initialEntry,
  onClose,
  onSave,
}: CardPickerSheetProps) {
  const [mode, setMode] = useState<'cards' | 'manual'>(
    initialEntry?.manualPoints !== null && initialEntry?.manualPoints !== undefined
      ? 'manual'
      : 'cards',
  );
  const [cards, setCards] = useState<CardRank[]>(initialEntry?.cards ?? []);
  const [manualValue, setManualValue] = useState<string>(
    initialEntry?.manualPoints !== null && initialEntry?.manualPoints !== undefined
      ? String(initialEntry.manualPoints)
      : '',
  );

  const roundInfo = useMemo(() => getRoundInfo(round), [round]);
  const { total, breakdown } = useMemo(
    () => calculateHandPoints(cards, round),
    [cards, round],
  );

  if (!isOpen) return null;

  const handleAddCard = (rank: CardRank) => {
    triggerTapHaptic();
    setCards((prev) => [...prev, rank]);
  };

  const handleRemoveCardAt = (idx: number) => {
    triggerTapHaptic();
    setCards((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleWentOut = () => {
    triggerTapHaptic();
    onSave({
      playerId: player.id,
      wentOut: true,
      cards: [],
      manualPoints: null,
    });
  };

  const handleSave = () => {
    triggerTapHaptic();
    if (mode === 'manual') {
      const parsed = Number.parseInt(manualValue, 10);
      const safePoints = Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
      onSave({
        playerId: player.id,
        wentOut: safePoints === 0,
        cards: [],
        manualPoints: safePoints,
      });
      return;
    }

    onSave({
      playerId: player.id,
      wentOut: cards.length === 0,
      cards,
      manualPoints: null,
    });
  };

  const displayTotal =
    mode === 'manual' ? Math.max(0, Number.parseInt(manualValue || '0', 10) || 0) : total;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="picker-title"
    >
      <div className="w-full max-w-md max-h-[94dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#220B37] border border-purple-400/30 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-purple-400/20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              {roundInfo.label} • {roundInfo.wildRank}s Wild (20 pts)
            </p>
            <h2 id="picker-title" className="text-lg font-bold text-white">
              {player.name}&apos;s Leftover Cards
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-slate-300"
            aria-label="Close score picker"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* One-Tap Went Out + Mode Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleWentOut}
              className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-emerald-950 font-bold text-sm flex items-center justify-center gap-2 shadow transition"
            >
              <Crown className="w-4 h-4" />
              Went Out (0 pts)
            </button>

            <div className="flex rounded-xl bg-black/35 p-1 border border-white/10 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMode('cards')}
                className={`px-3 py-2 rounded-lg transition ${
                  mode === 'cards' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Cards
              </button>
              <button
                type="button"
                onClick={() => setMode('manual')}
                className={`px-3 py-2 rounded-lg transition ${
                  mode === 'manual' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Manual
              </button>
            </div>
          </div>

          {mode === 'cards' ? (
            <>
              {/* Tap-to-Score Card Grid */}
              <div className="grid grid-cols-[repeat(auto-fit,minmax(68px,1fr))] gap-2.5">
                {ALL_CARD_RANKS.map((rank) => {
                  const pts = getCardPointValue(rank, round);
                  const wild = isCardWild(rank, round);
                  const isJoker = rank === 'JOKER';

                  return (
                    <button
                      key={rank}
                      type="button"
                      onClick={() => handleAddCard(rank)}
                      className={`relative min-h-[64px] rounded-2xl border flex flex-col items-center justify-center transition active:scale-95 shadow-sm ${
                        isJoker
                          ? 'bg-gradient-to-br from-purple-600 to-fuchsia-700 border-amber-300/70 text-white'
                          : wild
                            ? 'bg-gradient-to-br from-amber-400 to-amber-500 border-amber-200 text-purple-950'
                            : 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
                      }`}
                    >
                      {wild && !isJoker && (
                        <span className="absolute -top-1.5 right-1.5 px-1.5 py-0.2 rounded-full bg-purple-950 text-amber-300 text-[9px] font-extrabold uppercase tracking-wider border border-amber-300/40">
                          Wild
                        </span>
                      )}
                      {isJoker && (
                        <Sparkles className="w-3.5 h-3.5 text-amber-300 mb-0.5" />
                      )}
                      <span className="text-lg font-extrabold leading-none">
                        {isJoker ? 'JOKER' : rank}
                      </span>
                      <span
                        className={`text-[11px] font-semibold mt-1 ${
                          wild && !isJoker
                            ? 'text-purple-900'
                            : isJoker
                              ? 'text-amber-200'
                              : 'text-slate-300'
                        }`}
                      >
                        {pts} pts
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Leftover Hand Tray */}
              <div className="rounded-2xl bg-black/30 border border-purple-400/20 p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-purple-200">
                    Tapped Leftover Cards ({cards.length})
                  </span>
                  {cards.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCards([])}
                      className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-300"
                    >
                      <Delete className="w-3.5 h-3.5" /> Clear
                    </button>
                  )}
                </div>

                {breakdown.length === 0 ? (
                  <p className="text-xs text-slate-400 py-2 text-center">
                    Tap cards above to add leftover deadwood, or tap &ldquo;Went Out (0 pts)&rdquo;.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {breakdown.map((item, idx) => (
                      <button
                        key={`${item.card}-${idx}`}
                        type="button"
                        onClick={() => handleRemoveCardAt(idx)}
                        title="Tap to remove"
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border transition active:scale-95 ${
                          item.isWild
                            ? 'bg-amber-400/20 border-amber-400/50 text-amber-200'
                            : 'bg-white/10 border-white/15 text-white'
                        }`}
                      >
                        <span>{item.card === 'JOKER' ? 'JKR' : item.card}</span>
                        <span className="text-[10px] opacity-80">({item.points})</span>
                        <X className="w-3 h-3 opacity-70" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-2xl bg-black/30 border border-purple-400/20 p-4 space-y-2">
              <label
                htmlFor="manual-points-input"
                className="block text-xs font-semibold text-purple-200"
              >
                Enter Round Points Directly
              </label>
              <input
                id="manual-points-input"
                type="number"
                inputMode="numeric"
                min={0}
                max={999}
                value={manualValue}
                onChange={(e) => setManualValue(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl bg-black/40 border border-purple-400/40 px-4 py-3 text-2xl font-bold text-center text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pt-4 safe-pb bg-black/40 border-t border-purple-400/20 flex items-center justify-between gap-4">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-slate-400">
              Round Total
            </span>
            <span className="text-2xl font-black text-amber-300">{displayTotal} pts</span>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 py-3.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-purple-950 font-bold text-base flex items-center justify-center gap-2 shadow-lg transition"
          >
            <Check className="w-5 h-5" />
            Save {displayTotal} pts
          </button>
        </div>
      </div>
    </div>
  );
}
