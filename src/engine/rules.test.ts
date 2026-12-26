import { describe, expect, it } from 'vitest';
import {
  calculateHandPoints,
  computeGameStats,
  computeStandings,
  createNewGame,
  endGameEarly,
  getCardPointValue,
  getRoundInfo,
  saveRoundEntries,
  startTiebreakerRound,
} from './rules.ts';
import type { RoundNumber } from './types.ts';

describe('Five Crowns Rules & Scoring Engine', () => {
  it('maps rounds 1-11 to 3-13 cards and matching wild ranks', () => {
    const expected: Array<[RoundNumber, number, string]> = [
      [1, 3, '3'],
      [2, 4, '4'],
      [3, 5, '5'],
      [4, 6, '6'],
      [5, 7, '7'],
      [6, 8, '8'],
      [7, 9, '9'],
      [8, 10, '10'],
      [9, 11, 'J'],
      [10, 12, 'Q'],
      [11, 13, 'K'],
      [12, 6, '6'],
    ];

    for (const [round, cardsDealt, wildRank] of expected) {
      const info = getRoundInfo(round);
      expect(info.cardsDealt).toBe(cardsDealt);
      expect(info.wildRank).toBe(wildRank);
    }
  });

  it('enforces wild card 20-point precedence over face value and Joker 50 points', () => {
    // Round 1: 3s are wild (20 pts, not 3), 4s are 4, K is 13, Joker is 50
    expect(getCardPointValue('3', 1)).toBe(20);
    expect(getCardPointValue('4', 1)).toBe(4);
    expect(getCardPointValue('J', 1)).toBe(11);
    expect(getCardPointValue('Q', 1)).toBe(12);
    expect(getCardPointValue('K', 1)).toBe(13);
    expect(getCardPointValue('JOKER', 1)).toBe(50);

    // Round 9: Jacks are wild (20 pts instead of 11), 3s return to 3 pts
    expect(getCardPointValue('J', 9)).toBe(20);
    expect(getCardPointValue('3', 9)).toBe(3);

    // Round 11: Kings are wild (20 pts instead of 13)
    expect(getCardPointValue('K', 11)).toBe(20);
    expect(getCardPointValue('Q', 11)).toBe(12);
  });

  it('calculates leftover hand breakdown accurately', () => {
    // Round 4 (6s wild): [6, 6, JOKER, K, 4] => 20 + 20 + 50 + 13 + 4 = 107
    const result = calculateHandPoints(['6', '6', 'JOKER', 'K', '4'], 4);
    expect(result.total).toBe(107);
    expect(result.breakdown).toEqual([
      { card: '6', points: 20, isWild: true },
      { card: '6', points: 20, isWild: true },
      { card: 'JOKER', points: 50, isWild: true },
      { card: 'K', points: 13, isWild: false },
      { card: '4', points: 4, isWild: false },
    ]);
  });

  it('tracks a full 11-round game, ranks lowest score first, and declares winner', () => {
    let game = createNewGame({
      id: 'g1',
      playerNames: ['Alice', 'Bob', 'Charlie'],
      now: 1000,
    });

    const [alice, bob, charlie] = game.players;

    for (let r = 1; r <= 11; r++) {
      const round = r as RoundNumber;
      game = saveRoundEntries(
        game,
        round,
        {
          [alice.id]: { playerId: alice.id, wentOut: true, cards: [], manualPoints: null },
          [bob.id]: { playerId: bob.id, wentOut: false, cards: ['4'], manualPoints: null },
          [charlie.id]: {
            playerId: charlie.id,
            wentOut: false,
            cards: ['JOKER'],
            manualPoints: null,
          },
        },
        1000 + r,
      );
    }

    expect(game.status).toBe('completed');
    expect(game.winnerIds).toEqual([alice.id]);

    const standings = computeStandings(game);
    expect(standings.map((s) => s.player.name)).toEqual(['Alice', 'Bob', 'Charlie']);
    expect(standings[0].totalScore).toBe(0);
    expect(standings[0].wentOutCount).toBe(11);
    // Round 2 has 4s wild (20 pts), all other 10 rounds 4 is 4 pts => 10*4 + 20 = 60
    expect(standings[1].totalScore).toBe(60);
    expect(standings[2].totalScore).toBe(550);
  });

  it('recalculates totals cleanly when editing a past round', () => {
    let game = createNewGame({
      id: 'g2',
      playerNames: ['Alice', 'Bob'],
      now: 1000,
    });
    const [alice, bob] = game.players;

    game = saveRoundEntries(game, 1, {
      [alice.id]: { playerId: alice.id, wentOut: true, cards: [], manualPoints: null },
      [bob.id]: { playerId: bob.id, wentOut: false, cards: ['K'], manualPoints: null },
    });
    expect(game.currentRound).toBe(2);

    // Edit Round 1: Bob actually had a 3 (wild = 20 pts) instead of K (13 pts)
    game = saveRoundEntries(game, 1, {
      [alice.id]: { playerId: alice.id, wentOut: true, cards: [], manualPoints: null },
      [bob.id]: { playerId: bob.id, wentOut: false, cards: ['3'], manualPoints: null },
    });

    // Should remain on Round 2 and update Bob's score to 20
    expect(game.currentRound).toBe(2);
    const standings = computeStandings(game);
    expect(standings[1].totalScore).toBe(20);
  });

  it('supports tie detection and 6-card tiebreaker round', () => {
    let game = createNewGame({
      id: 'g3',
      playerNames: ['Alice', 'Bob'],
      startingRound: 11,
      now: 1000,
    });
    const [alice, bob] = game.players;

    game = saveRoundEntries(game, 11, {
      [alice.id]: { playerId: alice.id, wentOut: false, cards: ['5'], manualPoints: null },
      [bob.id]: { playerId: bob.id, wentOut: false, cards: ['5'], manualPoints: null },
    });

    expect(game.status).toBe('completed');
    expect(game.winnerIds).toEqual([alice.id, bob.id]);

    game = startTiebreakerRound(game);
    expect(game.status).toBe('active');
    expect(game.currentRound).toBe(12);

    game = saveRoundEntries(game, 12, {
      [alice.id]: { playerId: alice.id, wentOut: true, cards: [], manualPoints: null },
      [bob.id]: { playerId: bob.id, wentOut: false, cards: ['6'], manualPoints: null },
    });

    expect(game.status).toBe('completed');
    expect(game.winnerIds).toEqual([alice.id]);
    expect(computeStandings(game)[1].totalScore).toBe(25);
  });

  it('computes accurate post-game stats', () => {
    let game = createNewGame({
      id: 'g4',
      playerNames: ['Alice', 'Bob'],
      startingRound: 10,
      now: 1000,
    });
    const [alice, bob] = game.players;

    game = saveRoundEntries(game, 10, {
      [alice.id]: { playerId: alice.id, wentOut: true, cards: [], manualPoints: null },
      [bob.id]: { playerId: bob.id, wentOut: false, cards: ['JOKER', 'Q'], manualPoints: null },
    });

    const stats = computeGameStats(game);
    expect(stats.mostWentOut).toEqual({ playerNames: ['Alice'], count: 1 });
    expect(stats.highestSingleRound).toEqual({ playerName: 'Bob', round: 10, points: 70 });
    expect(stats.lowestNonZeroRound).toEqual({ playerName: 'Bob', round: 10, points: 70 });
    expect(stats.totalPointsScored).toBe(70);
  });

  it('throws on fewer than 2 players or missing player entry in standard rounds', () => {
    expect(() =>
      createNewGame({ id: 'bad', playerNames: ['Solo'], now: 1000 }),
    ).toThrow(/at least 2 players/i);

    const game = createNewGame({ id: 'g5', playerNames: ['Alice', 'Bob'], now: 1000 });
    const [alice] = game.players;

    expect(() =>
      saveRoundEntries(game, 1, {
        [alice.id]: { playerId: alice.id, wentOut: true, cards: [], manualPoints: null },
      }),
    ).toThrow(/Missing score entry/i);
  });

  it('clamps negative manual points to 0 and marks player wentOut', () => {
    let game = createNewGame({ id: 'g6', playerNames: ['Alice', 'Bob'], now: 1000 });
    const [alice, bob] = game.players;

    game = saveRoundEntries(game, 1, {
      [alice.id]: { playerId: alice.id, wentOut: false, cards: [], manualPoints: -15 },
      [bob.id]: { playerId: bob.id, wentOut: false, cards: [], manualPoints: 18 },
    });

    expect(game.rounds[1].entries[alice.id].points).toBe(0);
    expect(game.rounds[1].entries[alice.id].wentOut).toBe(true);
    expect(game.rounds[1].entries[bob.id].points).toBe(18);
  });

  it('ends a game early, crowns current leader, and leaves remaining rounds unplayed', () => {
    let game = createNewGame({ id: 'g7', playerNames: ['Alice', 'Bob'], now: 1000 });
    const [alice, bob] = game.players;

    game = saveRoundEntries(game, 1, {
      [alice.id]: { playerId: alice.id, wentOut: true, cards: [], manualPoints: null },
      [bob.id]: { playerId: bob.id, wentOut: false, cards: ['K'], manualPoints: null },
    });

    const ended = endGameEarly(game, 2000);
    expect(ended.status).toBe('completed');
    expect(ended.completedAt).toBe(2000);
    expect(ended.winnerIds).toEqual([alice.id]);

    const standings = computeStandings(ended);
    expect(standings[0].roundScores[1]).toBe(0);
    expect(standings[0].roundScores[2]).toBeNull();
    expect(standings[0].roundScores[11]).toBeNull();
  });
});
