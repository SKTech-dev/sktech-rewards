import type {
  Card,
  GamePhase,
  PlayedCard,
  RoundScoreResult,
  Seat,
  Suit,
  Team,
} from "../../types";

export const OMI_TARGET_TOKENS = 10;
export const OMI_TRICKS_PER_ROUND = 8;

export interface OmiLastTrick {
  cards: PlayedCard[];
  winnerSeat: Seat;
  winnerTeam: Team;
  wasTrumpCut: boolean;
}

export interface OmiState {
  gameId: "omi";
  seed: string;
  phase: GamePhase;
  roundNumber: number;
  dealer: Seat;
  trumpSelector: Seat;
  trumpTeam: Team;
  trumpSuit: Suit | null;
  activeSeat: Seat;
  hands: [Card[], Card[], Card[], Card[]];
  remainingDeck: Card[];
  currentTrick: PlayedCard[];
  lastTrick: OmiLastTrick | null;
  tricksPlayed: number;
  tricksWon: [number, number];
  teamTokens: [number, number];
  carryOverTokens: number;
  winnerTeam: Team | null;
  lastRoundResult: RoundScoreResult | null;
}

export type OmiMove =
  | {
      type: "select_trump";
      seat: Seat;
      suit: Suit;
    }
  | {
      type: "play_card";
      seat: Seat;
      cardId: string;
    };
