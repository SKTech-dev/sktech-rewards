import type { BoardGamePlugin } from "../../types";
import { getDaamBotMove } from "./bot";
import {
  applyDaamMove,
  getDaamLegalMoves,
  initDaamGame,
  undoDaamMove,
} from "./rules";
import type { DaamGameState, DaamMove } from "./types";

export const daamPlugin: BoardGamePlugin<DaamGameState, DaamMove> = {
  id: "daam",
  nameEn: "Daam (Checkers)",
  nameSi: "දාම් (Daam)",
  initGame: () => initDaamGame({ boardSize: 12, mandatoryCapture: true }),
  getLegalMoves: (state) => getDaamLegalMoves(state),
  applyMove: applyDaamMove,
  undoMove: undoDaamMove,
  getBotMove: getDaamBotMove,
};

export * from "./types";
export * from "./rules";
export * from "./bot";
