import type {
  Card,
  GamePhase,
  OmiRank,
  PlayedCard,
  RoundScoreResult,
  Seat,
  Suit,
  Team,
} from "../../types";

export const THREE_OH_FOUR_TARGET_STONES = 10;
export const THREE_OH_FOUR_TRICKS_PER_ROUND = 8;
export const THREE_OH_FOUR_TOTAL_POINTS = 304;

export const THREE_OH_FOUR_POINTS: Record<OmiRank, number> = {
  J: 30,
  "9": 20,
  A: 11,
  "10": 10,
  K: 3,
  Q: 2,
  "8": 0,
  "7": 0,
};

/**
 * Ascending strength order in 304 (matches point order: 7 < 8 < Q < K < 10 < A < 9 < J).
 */
export const THREE_OH_FOUR_RANK_ORDER: readonly OmiRank[] = [
  "7",
  "8",
  "Q",
  "K",
  "10",
  "A",
  "9",
  "J",
];

export const VALID_304_BIDS: readonly number[] = [
  160, 170, 180, 190, 200, 210, 220, 230, 240, 250, 260, 270, 280, 290, 300,
  304,
];

export interface ThreeOhFourLastTrick {
  cards: PlayedCard[];
  winnerSeat: Seat;
  winnerTeam: Team;
  pointsWon: number;
  wasTrumpCut: boolean;
}

export interface ThreeOhFourState {
  gameId: "304";
  seed: string;
  phase: GamePhase;
  roundNumber: number;
  redealCount: number;
  dealer: Seat;
  activeSeat: Seat;
  // Bidding state
  highestBid: number;
  highestBidder: Seat | null;
  passedSeats: [boolean, boolean, boolean, boolean];
  contract: number;
  contractSeat: Seat | null;
  contractTeam: Team | null;
  // Closed trump state
  closedTrumpCard: Card | null;
  trumpSuit: Suit | null;
  trumpRevealed: boolean;
  trumpRevealedBy: Seat | null;
  // Cards & trick state
  hands: [Card[], Card[], Card[], Card[]];
  remainingDeck: Card[];
  currentTrick: PlayedCard[];
  lastTrick: ThreeOhFourLastTrick | null;
  tricksPlayed: number;
  roundPoints: [number, number];
  // Match stones / points
  teamStones: [number, number];
  winnerTeam: Team | null;
  lastRoundResult: RoundScoreResult | null;
}

export type ThreeOhFourMove =
  | { type: "bid"; seat: Seat; amount: number }
  | { type: "pass"; seat: Seat }
  | { type: "select_closed_trump"; seat: Seat; cardId: string }
  | { type: "reveal_trump"; seat: Seat }
  | { type: "play_card"; seat: Seat; cardId: string };
