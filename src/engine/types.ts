export type CardRank =
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K'
  | 'JOKER';

/**
 * Rounds 1-11 are standard Five Crowns rounds.
 * Round 12 represents the optional 6-card Tiebreaker round (6s wild).
 */
export type RoundNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type PlayerColor =
  | 'purple'
  | 'gold'
  | 'crimson'
  | 'emerald'
  | 'blue'
  | 'orange'
  | 'teal'
  | 'pink';

export interface Player {
  id: string;
  name: string;
  color: PlayerColor;
  seatOrder: number;
}

export interface PlayerRoundEntry {
  playerId: string;
  wentOut: boolean;
  cards: CardRank[];
  manualPoints: number | null;
  points: number;
}

export interface RoundRecord {
  round: RoundNumber;
  entries: Record<string, PlayerRoundEntry>;
  completedAt: number;
}

export type GameStatus = 'active' | 'completed';

export interface GameRecord {
  id: string;
  title: string;
  status: GameStatus;
  players: Player[];
  startingRound: RoundNumber;
  currentRound: RoundNumber;
  rounds: Record<number, RoundRecord>;
  hasTiebreaker: boolean;
  winnerIds: string[];
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
}

export interface RoundInfo {
  round: RoundNumber;
  label: string;
  shortLabel: string;
  cardsDealt: number;
  wildRank: Exclude<CardRank, 'JOKER'>;
  isTiebreaker: boolean;
}

export interface CardPointBreakdown {
  card: CardRank;
  points: number;
  isWild: boolean;
}

export interface PlayerStanding {
  player: Player;
  rank: number;
  totalScore: number;
  lastRoundPoints: number | null;
  lastRoundWentOut: boolean;
  roundsPlayed: number;
  wentOutCount: number;
  roundScores: Record<number, number | null>;
}

export interface GameStats {
  mostWentOut: { playerNames: string[]; count: number } | null;
  highestSingleRound: { playerName: string; round: RoundNumber; points: number } | null;
  lowestNonZeroRound: { playerName: string; round: RoundNumber; points: number } | null;
  totalPointsScored: number;
}
