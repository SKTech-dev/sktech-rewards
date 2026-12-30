import type { Square } from "chess.js";
import type { BoardGamePlugin } from "../../types";
import { getChessBotMove } from "./bot";
import {
  applyChessMove,
  type ChessGameState,
  type ChessMoveInput,
  getChessLegalMoves,
  initChessGame,
  undoChessMove,
} from "./engine";

export const chessPlugin: BoardGamePlugin<ChessGameState, ChessMoveInput> = {
  id: "chess",
  nameEn: "Chess",
  nameSi: "චෙස් (Chess)",
  initGame: initChessGame,
  getLegalMoves: (state, from) =>
    getChessLegalMoves(state, from as Square | undefined).map((m) => ({
      from: m.from,
      to: m.to,
      promotion: m.promotion,
    })),
  applyMove: applyChessMove,
  undoMove: undoChessMove,
  getBotMove: getChessBotMove,
};

export * from "./engine";
export * from "./bot";
