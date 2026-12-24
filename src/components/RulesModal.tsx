import { Crown, X } from 'lucide-react';
import { FIVE_SUITS } from './uiTokens.ts';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RulesModal({ isOpen, onClose }: RulesModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
    >
      <div className="w-full max-w-lg max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#240D3A] border border-purple-400/25 shadow-2xl px-5 pt-5 safe-pb text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-purple-400/20">
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-400" />
            <h2 id="rules-modal-title" className="text-lg font-bold text-white">
              Five Crowns Quick Rules
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-slate-300"
            aria-label="Close rules"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-200">
          <div className="flex items-center justify-center gap-4 py-2 rounded-xl bg-black/25 border border-white/10">
            {FIVE_SUITS.map((s) => (
              <div key={s.name} className="flex flex-col items-center">
                <span className={`text-xl font-bold ${s.colorClass}`}>{s.symbol}</span>
                <span className="text-[11px] text-slate-400">{s.name}</span>
              </div>
            ))}
          </div>

          <section>
            <h3 className="font-semibold text-amber-300 mb-1">Goal &amp; 11 Rounds</h3>
            <p className="text-slate-300">
              Lowest cumulative score after <strong>11 rounds</strong> wins. Round 1 deals{' '}
              <strong>3 cards</strong> (3s wild) and increases by 1 card each round up to Round 11
              (<strong>13 cards</strong>, Kings wild).
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-amber-300 mb-1">Valid Melds</h3>
            <ul className="list-disc pl-5 space-y-1 text-slate-300">
              <li>
                <strong>Book:</strong> 3+ cards of the same rank (e.g., 8♣ 8♠ 8♥).
              </li>
              <li>
                <strong>Run:</strong> 3+ consecutive cards of the same suit (3–K).
              </li>
              <li>
                <strong>Going Out:</strong> Arrange your entire hand into books/runs leaving 1 card
                to discard. Every other player gets 1 final turn.
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-amber-300 mb-1">Leftover Card Points</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-white/5 p-2.5 border border-white/10">
                <span className="font-semibold text-emerald-300">Went Out:</span> 0 pts
              </div>
              <div className="rounded-lg bg-white/5 p-2.5 border border-white/10">
                <span className="font-semibold text-white">3 – 10:</span> Face value (3–10)
              </div>
              <div className="rounded-lg bg-white/5 p-2.5 border border-white/10">
                <span className="font-semibold text-white">Jack / Queen / King:</span> 11 / 12 / 13
              </div>
              <div className="rounded-lg bg-amber-500/15 p-2.5 border border-amber-400/30">
                <span className="font-semibold text-amber-300">Current Wild:</span> 20 pts
              </div>
              <div className="col-span-2 rounded-lg bg-purple-500/20 p-2.5 border border-purple-400/30">
                <span className="font-semibold text-purple-200">Joker (Always Wild):</span> 50 pts
              </div>
            </div>
          </section>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-purple-950 font-bold text-sm transition"
        >
          Got It
        </button>
      </div>
    </div>
  );
}
