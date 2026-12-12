import { z } from 'zod';

export const cardRankSchema = z.enum([
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
  'JOKER',
]);

export const roundNumberSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
  z.literal(7),
  z.literal(8),
  z.literal(9),
  z.literal(10),
  z.literal(11),
  z.literal(12),
]);

export const playerColorSchema = z.enum([
  'purple',
  'gold',
  'crimson',
  'emerald',
  'blue',
  'orange',
  'teal',
  'pink',
]);

export const playerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(40),
  color: playerColorSchema,
  seatOrder: z.number().int().nonnegative(),
});

export const playerRoundEntrySchema = z.object({
  playerId: z.string().min(1),
  wentOut: z.boolean(),
  cards: z.array(cardRankSchema),
  manualPoints: z.number().int().nonnegative().nullable(),
  points: z.number().int().nonnegative(),
});

export const roundRecordSchema = z.object({
  round: roundNumberSchema,
  entries: z.record(z.string(), playerRoundEntrySchema),
  completedAt: z.number(),
});

export const gameRecordSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(80),
  status: z.enum(['active', 'completed']),
  players: z.array(playerSchema).min(2),
  startingRound: roundNumberSchema,
  currentRound: roundNumberSchema,
  rounds: z.record(z.string(), roundRecordSchema),
  hasTiebreaker: z.boolean(),
  winnerIds: z.array(z.string()),
  createdAt: z.number(),
  updatedAt: z.number(),
  completedAt: z.number().nullable(),
});
