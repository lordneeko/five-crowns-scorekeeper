import type { PlayerColor } from '../engine/types.ts';

export const PLAYER_COLOR_STYLES: Record<
  PlayerColor,
  { badge: string; ring: string; dot: string }
> = {
  purple: {
    badge: 'bg-purple-500/25 text-purple-200 border-purple-400/40',
    ring: 'ring-purple-400/50',
    dot: 'bg-purple-400',
  },
  gold: {
    badge: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
    ring: 'ring-amber-400/50',
    dot: 'bg-amber-400',
  },
  crimson: {
    badge: 'bg-red-500/25 text-red-200 border-red-400/40',
    ring: 'ring-red-400/50',
    dot: 'bg-red-400',
  },
  emerald: {
    badge: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
    ring: 'ring-emerald-400/50',
    dot: 'bg-emerald-400',
  },
  blue: {
    badge: 'bg-blue-500/25 text-blue-200 border-blue-400/40',
    ring: 'ring-blue-400/50',
    dot: 'bg-blue-400',
  },
  orange: {
    badge: 'bg-orange-500/25 text-orange-200 border-orange-400/40',
    ring: 'ring-orange-400/50',
    dot: 'bg-orange-400',
  },
  teal: {
    badge: 'bg-teal-500/25 text-teal-200 border-teal-400/40',
    ring: 'ring-teal-400/50',
    dot: 'bg-teal-400',
  },
  pink: {
    badge: 'bg-pink-500/25 text-pink-200 border-pink-400/40',
    ring: 'ring-pink-400/50',
    dot: 'bg-pink-400',
  },
};

export const FIVE_SUITS = [
  { name: 'Stars', symbol: '★', colorClass: 'text-amber-400' },
  { name: 'Hearts', symbol: '♥', colorClass: 'text-red-500' },
  { name: 'Clubs', symbol: '♣', colorClass: 'text-emerald-400' },
  { name: 'Spades', symbol: '♠', colorClass: 'text-slate-200' },
  { name: 'Diamonds', symbol: '♦', colorClass: 'text-blue-400' },
] as const;

export function formatOrdinal(rank: number): string {
  const mod100 = rank % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${rank}th`;
  switch (rank % 10) {
    case 1:
      return `${rank}st`;
    case 2:
      return `${rank}nd`;
    case 3:
      return `${rank}rd`;
    default:
      return `${rank}th`;
  }
}

export function formatRelativeDate(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}
