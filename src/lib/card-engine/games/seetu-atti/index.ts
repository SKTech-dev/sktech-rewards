import type { GamePlugin } from "../../types";
import { getSeetuBotMove } from "./bot";
import {
  applySeetuMove,
  getSeetuLegalMoves,
  initSeetuMatch,
  isSeetuRoundOver,
  scoreSeetuRound,
} from "./rules";
import type { SeetuMove, SeetuState } from "./types";

export const seetuAttiPlugin: GamePlugin<SeetuState, SeetuMove> = {
  id: "seetu-atti",
  nameEn: "Seetu Atti",
  nameSi: "සීට්ටු (Seetu Atti)",
  initMatch: initSeetuMatch,
  getLegalMoves: getSeetuLegalMoves,
  applyMove: applySeetuMove,
  isRoundOver: isSeetuRoundOver,
  scoreRound: scoreSeetuRound,
  getBotMove: getSeetuBotMove,
};

export * from "./types";
export * from "./rules";
export * from "./bot";
