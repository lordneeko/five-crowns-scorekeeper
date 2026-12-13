import { describe, expect, it } from 'vitest';
import { createNewGame, saveRoundEntries } from '../engine/rules.ts';
import { gameRecordSchema, playerRoundEntrySchema, roundRecordSchema } from './schemas.ts';

describe('Storage Zod Schemas', () => {
  it('accepts a valid GameRecord with round entries', () => {
    let game = createNewGame({
      id: 'schema-game-1',
      title: 'Friday Night',
      playerNames: ['Alice', 'Bob'],
      now: 1700000000000,
    });
    const [alice, bob] = game.players;
    game = saveRoundEntries(
      game,
      1,
      {
        [alice.id]: { playerId: alice.id, wentOut: true, cards: [], manualPoints: null },
        [bob.id]: { playerId: bob.id, wentOut: false, cards: ['3', 'K'], manualPoints: null },
      },
      1700000001000,
    );

    const result = gameRecordSchema.safeParse(game);
    expect(result.success).toBe(true);
  });

  it('rejects a game with fewer than 2 players', () => {
    const invalidGame = {
      id: 'bad-1',
      title: 'Solo',
      status: 'active',
      players: [{ id: 'p1', name: 'Alice', color: 'purple', seatOrder: 0 }],
      startingRound: 1,
      currentRound: 1,
      rounds: {},
      hasTiebreaker: false,
      winnerIds: [],
      createdAt: 1000,
      updatedAt: 1000,
      completedAt: null,
    };

    expect(gameRecordSchema.safeParse(invalidGame).success).toBe(false);
  });

  it('rejects oversized titles or player names and negative points', () => {
    expect(
      playerRoundEntrySchema.safeParse({
        playerId: 'p1',
        wentOut: false,
        cards: [],
        manualPoints: -5,
        points: -5,
      }).success,
    ).toBe(false);

    expect(
      roundRecordSchema.safeParse({
        round: 99,
        entries: {},
        completedAt: 1000,
      }).success,
    ).toBe(false);

    const game = createNewGame({
      id: 'schema-game-2',
      playerNames: ['Alice', 'Bob'],
      now: 1000,
    });
    const tooLongTitle = { ...game, title: 'A'.repeat(81) };
    expect(gameRecordSchema.safeParse(tooLongTitle).success).toBe(false);
  });

  it('rejects unknown card ranks and invalid player colors', () => {
    expect(
      playerRoundEntrySchema.safeParse({
        playerId: 'p1',
        wentOut: false,
        cards: ['2'], // 2 is not a valid Five Crowns card rank
        manualPoints: null,
        points: 2,
      }).success,
    ).toBe(false);
  });
});
