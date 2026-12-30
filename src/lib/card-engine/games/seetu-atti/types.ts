import type {
  Card,
  GamePhase,
  PlayedCard,
  Seat,
  Suit,
} from "../../types";

export const SEETU_TOTAL_CARDS = 52;
export const SEETU_ACE_OF_SPADES_ID = "A_spades";

export interface SeetuLastRoundEvent {
  type: "no_cut" | "cut";
  cards: PlayedCard[];
  leadSuit: Suit;
  winnerOrPunishedSeat: Seat;
  cutterSeat: Seat | null;
  pickedUpCount: number;
}

export interface SeetuState {
  gameId: "seetu-atti";
  seed: string;
  phase: GamePhase;
  roundNumber: number;
  isFirstMove: boolean;
  activeSeat: Seat;
  /** Seats participating in the current center trick (non-Safe seats at start of round) */
  roundParticipants: Seat[];
  hands: [Card[], Card[], Card[], Card[]];
  currentTrick: PlayedCard[];
  discardedCount: number;
  /** Ordered list of seats that reached 0 cards and are Safe */
  finishedOrder: Seat[];
  /** Remaining player holding cards when match ends (Booruwa) */
  loserSeat: Seat | null;
  /** Suits known to have been cut/voided by at least one player */
  voidedSuits: Suit[];
  lastEvent: SeetuLastRoundEvent | null;
}

export interface SeetuMove {
  type: "play_card";
  seat: Seat;
  cardId: string;
}
