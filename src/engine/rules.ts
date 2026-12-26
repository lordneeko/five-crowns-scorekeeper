import type {
  CardPointBreakdown,
  CardRank,
  GameRecord,
  GameStats,
  Player,
  PlayerColor,
  PlayerRoundEntry,
  PlayerStanding,
  RoundInfo,
  RoundNumber,
} from './types.ts';

export const NON_JOKER_RANKS: readonly Exclude<CardRank, 'JOKER'>[] = [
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
] as const;

export const ALL_CARD_RANKS: readonly CardRank[] = [...NON_JOKER_RANKS, 'JOKER'] as const;

export const PLAYER_COLORS: readonly PlayerColor[] = [
  'purple',
  'gold',
  'crimson',
  'emerald',
  'blue',
  'orange',
  'teal',
  'pink',
] as const;

export const STANDARD_ROUNDS: readonly RoundNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;

const FACE_VALUES: Record<Exclude<CardRank, 'JOKER'>, number> = {
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: 11,
  Q: 12,
  K: 13,
};

export const JOKER_POINTS = 50;
export const WILD_CARD_POINTS = 20;

export function getRoundInfo(round: RoundNumber): RoundInfo {
  if (round === 12) {
    return {
      round: 12,
      label: 'Tiebreaker Round',
      shortLabel: 'TB',
      cardsDealt: 6,
      wildRank: '6',
      isTiebreaker: true,
    };
  }

  const wildRank = NON_JOKER_RANKS[round - 1];
  return {
    round,
    label: `Round ${round}`,
    shortLabel: `R${round}`,
    cardsDealt: round + 2,
    wildRank,
    isTiebreaker: false,
  };
}

export function getCardPointValue(card: CardRank, round: RoundNumber): number {
  if (card === 'JOKER') {
    return JOKER_POINTS;
  }
  const { wildRank } = getRoundInfo(round);
  if (card === wildRank) {
    return WILD_CARD_POINTS;
  }
  return FACE_VALUES[card];
}

export function isCardWild(card: CardRank, round: RoundNumber): boolean {
  if (card === 'JOKER') {
    return true;
  }
  return card === getRoundInfo(round).wildRank;
}

export function calculateHandPoints(
  cards: readonly CardRank[],
  round: RoundNumber,
): { total: number; breakdown: CardPointBreakdown[] } {
  let total = 0;
  const breakdown: CardPointBreakdown[] = cards.map((card) => {
    const points = getCardPointValue(card, round);
    total += points;
    return {
      card,
      points,
      isWild: isCardWild(card, round),
    };
  });

  return { total, breakdown };
}

export function normalizeRoundEntry(
  entry: Omit<PlayerRoundEntry, 'points'>,
  round: RoundNumber,
): PlayerRoundEntry {
  if (entry.wentOut) {
    return {
      playerId: entry.playerId,
      wentOut: true,
      cards: [],
      manualPoints: null,
      points: 0,
    };
  }

  if (entry.manualPoints !== null) {
    const clamped = Math.max(0, Math.round(entry.manualPoints));
    return {
      playerId: entry.playerId,
      wentOut: clamped === 0,
      cards: [],
      manualPoints: clamped,
      points: clamped,
    };
  }

  const { total } = calculateHandPoints(entry.cards, round);
  return {
    playerId: entry.playerId,
    wentOut: entry.cards.length === 0,
    cards: [...entry.cards],
    manualPoints: null,
    points: total,
  };
}

export function createNewGame(params: {
  id: string;
  title?: string;
  playerNames: string[];
  startingRound?: RoundNumber;
  now?: number;
}): GameRecord {
  const cleanedNames = params.playerNames.map((n) => n.trim()).filter((n) => n.length > 0);
  if (cleanedNames.length < 2) {
    throw new Error('Five Crowns requires at least 2 players.');
  }

  const startingRound: RoundNumber =
    params.startingRound && params.startingRound >= 1 && params.startingRound <= 11
      ? params.startingRound
      : 1;

  const now = params.now ?? Date.now();
  const players: Player[] = cleanedNames.map((name, idx) => ({
    id: `p_${idx + 1}_${now.toString(36)}`,
    name,
    color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
    seatOrder: idx,
  }));

  const defaultTitle =
    cleanedNames.length <= 3
      ? cleanedNames.join(' vs ')
      : `${cleanedNames[0]}, ${cleanedNames[1]} + ${cleanedNames.length - 2} more`;

  return {
    id: params.id,
    title: params.title?.trim() || defaultTitle,
    status: 'active',
    players,
    startingRound,
    currentRound: startingRound,
    rounds: {},
    hasTiebreaker: false,
    winnerIds: [],
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  };
}

export function computeStandings(game: GameRecord): PlayerStanding[] {
  const completedRoundNumbers = Object.keys(game.rounds)
    .map(Number)
    .sort((a, b) => a - b);

  const latestRoundNum =
    completedRoundNumbers.length > 0
      ? completedRoundNumbers[completedRoundNumbers.length - 1]
      : null;

  const raw = game.players.map((player) => {
    let totalScore = 0;
    let roundsPlayed = 0;
    let wentOutCount = 0;
    const roundScores: Record<number, number | null> = {};

    for (const roundNum of STANDARD_ROUNDS) {
      const roundRec = game.rounds[roundNum];
      const entry = roundRec?.entries[player.id];
      if (entry) {
        roundScores[roundNum] = entry.points;
        totalScore += entry.points;
        roundsPlayed += 1;
        if (entry.wentOut) {
          wentOutCount += 1;
        }
      } else {
        roundScores[roundNum] = null;
      }
    }

    if (game.rounds[12]) {
      const tbEntry = game.rounds[12].entries[player.id];
      if (tbEntry) {
        roundScores[12] = tbEntry.points;
        totalScore += tbEntry.points;
        roundsPlayed += 1;
        if (tbEntry.wentOut) {
          wentOutCount += 1;
        }
      } else {
        roundScores[12] = null;
      }
    }

    const latestEntry =
      latestRoundNum !== null ? game.rounds[latestRoundNum]?.entries[player.id] : undefined;

    return {
      player,
      rank: 1,
      totalScore,
      lastRoundPoints: latestEntry ? latestEntry.points : null,
      lastRoundWentOut: latestEntry ? latestEntry.wentOut : false,
      roundsPlayed,
      wentOutCount,
      roundScores,
    };
  });

  raw.sort((a, b) => {
    if (a.totalScore !== b.totalScore) {
      return a.totalScore - b.totalScore;
    }
    if (a.wentOutCount !== b.wentOutCount) {
      return b.wentOutCount - a.wentOutCount;
    }
    return a.player.seatOrder - b.player.seatOrder;
  });

  // Standard competition ranking (1, 1, 3) based on totalScore
  for (let i = 0; i < raw.length; i++) {
    if (i > 0 && raw[i].totalScore === raw[i - 1].totalScore) {
      raw[i].rank = raw[i - 1].rank;
    } else {
      raw[i].rank = i + 1;
    }
  }

  return raw;
}

export function getLeaderIds(game: GameRecord): string[] {
  const standings = computeStandings(game);
  if (standings.length === 0) return [];
  const bestScore = standings[0].totalScore;
  return standings.filter((s) => s.totalScore === bestScore).map((s) => s.player.id);
}

export function saveRoundEntries(
  game: GameRecord,
  round: RoundNumber,
  rawEntries: Record<string, Omit<PlayerRoundEntry, 'points'>>,
  now: number = Date.now(),
): GameRecord {
  const normalizedEntries: Record<string, PlayerRoundEntry> = {};

  for (const player of game.players) {
    const raw = rawEntries[player.id];
    if (!raw) {
      // For tiebreaker round, non-tied players may be omitted (score 0 / not participating)
      if (round === 12) {
        continue;
      }
      throw new Error(`Missing score entry for player "${player.name}".`);
    }
    normalizedEntries[player.id] = normalizeRoundEntry(raw, round);
  }

  const updatedRounds: Record<number, GameRecord['rounds'][number]> = {
    ...game.rounds,
    [round]: {
      round,
      entries: normalizedEntries,
      completedAt: now,
    },
  };

  const isEditingPastRound = Boolean(game.rounds[round]);
  let nextRound: RoundNumber = game.currentRound;
  let status = game.status;
  let completedAt = game.completedAt;

  if (!isEditingPastRound && round === game.currentRound) {
    if (round === 11 || round === 12) {
      status = 'completed';
      completedAt = now;
    } else {
      nextRound = (round + 1) as RoundNumber;
    }
  }

  const draftGame: GameRecord = {
    ...game,
    rounds: updatedRounds,
    currentRound: nextRound,
    status,
    updatedAt: now,
    completedAt,
    winnerIds: [],
  };

  if (status === 'completed') {
    draftGame.winnerIds = getLeaderIds(draftGame);
  }

  return draftGame;
}

export function startTiebreakerRound(game: GameRecord, now: number = Date.now()): GameRecord {
  return {
    ...game,
    status: 'active',
    hasTiebreaker: true,
    currentRound: 12,
    winnerIds: [],
    updatedAt: now,
    completedAt: null,
  };
}

export function endGameEarly(game: GameRecord, now: number = Date.now()): GameRecord {
  const draftGame: GameRecord = {
    ...game,
    status: 'completed',
    updatedAt: now,
    completedAt: now,
    winnerIds: [],
  };
  draftGame.winnerIds = getLeaderIds(draftGame);
  return draftGame;
}

export function computeGameStats(game: GameRecord): GameStats {
  const standings = computeStandings(game);
  const playerMap = new Map(game.players.map((p) => [p.id, p]));

  let maxWentOut = 0;
  for (const s of standings) {
    if (s.wentOutCount > maxWentOut) {
      maxWentOut = s.wentOutCount;
    }
  }
  const mostWentOut =
    maxWentOut > 0
      ? {
          playerNames: standings
            .filter((s) => s.wentOutCount === maxWentOut)
            .map((s) => s.player.name),
          count: maxWentOut,
        }
      : null;

  let highestSingleRound: GameStats['highestSingleRound'] = null;
  let lowestNonZeroRound: GameStats['lowestNonZeroRound'] = null;
  let totalPointsScored = 0;

  for (const roundRec of Object.values(game.rounds)) {
    for (const entry of Object.values(roundRec.entries)) {
      totalPointsScored += entry.points;
      const player = playerMap.get(entry.playerId);
      if (!player) continue;

      if (!highestSingleRound || entry.points > highestSingleRound.points) {
        highestSingleRound = {
          playerName: player.name,
          round: roundRec.round,
          points: entry.points,
        };
      }

      if (
        entry.points > 0 &&
        (!lowestNonZeroRound || entry.points < lowestNonZeroRound.points)
      ) {
        lowestNonZeroRound = {
          playerName: player.name,
          round: roundRec.round,
          points: entry.points,
        };
      }
    }
  }

  return {
    mostWentOut,
    highestSingleRound,
    lowestNonZeroRound,
    totalPointsScored,
  };
}
