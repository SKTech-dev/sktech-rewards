export type Suit = "spades" | "hearts" | "diamonds" | "clubs";

export type Rank =
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "J"
  | "Q"
  | "K"
  | "A";

export type OmiRank = "7" | "8" | "9" | "10" | "J" | "Q" | "K" | "A";

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

/**
 * Counter-clockwise seat indexing (authentic Sri Lankan Omi / 304 flow):
 * 0 = Bottom (You), 1 = Right (Opponent), 2 = Top (Partner), 3 = Left (Opponent)
 */
export type Seat = 0 | 1 | 2 | 3;

/**
 * Team 0 = Seats 0 & 2 (You + Partner)
 * Team 1 = Seats 1 & 3 (Opponents)
 */
export type Team = 0 | 1;

/**
 * Generic game phases supporting Omi, 304 (bidding / closed_trump), and Seetu Atti.
 */
export type GamePhase =
  | "idle"
  | "deal_phase1"
  | "bidding"
  | "trump_select"
  | "closed_trump"
  | "deal_phase2"
  | "playing"
  | "trick_resolve"
  | "round_end"
  | "match_end";

export interface PlayedCard {
  seat: Seat;
  card: Card;
}

export interface RoundScoreResult {
  winnerTeam: Team | null;
  pointsAwarded: number;
  carryOverAfter: number;
  isTie: boolean;
  summaryEn: string;
  summarySi: string;
}

export interface MatchResult {
  gameId: string;
  seed: string;
  winnerTeam: Team;
  scores: [number, number];
  roundsPlayed: number;
  completedAt: string;
}

export interface GamePlugin<TState, TMove> {
  readonly id: string;
  readonly nameEn: string;
  readonly nameSi: string;
  initMatch(seed: string): TState;
  getLegalMoves(state: TState, seat: Seat): TMove[];
  applyMove(state: TState, move: TMove): TState;
  isRoundOver(state: TState): boolean;
  scoreRound(state: TState): { nextState: TState; result: RoundScoreResult };
  getBotMove(state: TState, seat: Seat): TMove;
}

export function getTeamForSeat(seat: Seat): Team {
  return seat % 2 === 0 ? 0 : 1;
}

export function getPartnerSeat(seat: Seat): Seat {
  return ((seat + 2) % 4) as Seat;
}

export function getNextSeat(seat: Seat): Seat {
  return ((seat + 1) % 4) as Seat;
}

export const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: "♠",
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
};

export const SUIT_LABELS: Record<Suit, { en: string; si: string }> = {
  spades: { en: "Spades", si: "ඉස්කෝප්ප" },
  hearts: { en: "Hearts", si: "හාරත" },
  diamonds: { en: "Diamonds", si: "රුවිත" },
  clubs: { en: "Clubs", si: "කලාබර" },
};
