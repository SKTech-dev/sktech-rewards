import type { GamePlugin } from "../../types";
import { getOmiBotMove } from "./bot";
import {
  applyOmiMove,
  getOmiLegalMoves,
  initOmiMatch,
  isOmiRoundOver,
  scoreOmiRound,
} from "./rules";
import type { OmiMove, OmiState } from "./types";

export const omiPlugin: GamePlugin<OmiState, OmiMove> = {
  id: "omi",
  nameEn: "Omi",
  nameSi: "ඕමි",
  initMatch: initOmiMatch,
  getLegalMoves: getOmiLegalMoves,
  applyMove: applyOmiMove,
  isRoundOver: isOmiRoundOver,
  scoreRound: scoreOmiRound,
  getBotMove: getOmiBotMove,
};

export * from "./types";
export * from "./rules";
export * from "./bot";
