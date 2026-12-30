import type { BoardGameStatus, PlayerColor } from "../../types";

export type DaamBoardSize = 8 | 10 | 12;

export interface DaamCoord {
  row: number;
  col: number;
}

export interface DaamPiece {
  id: string;
  color: PlayerColor;
  isKing: boolean;
}

export interface DaamMove {
  from: DaamCoord;
  to: DaamCoord;
  captured: DaamCoord | null;
}

export interface DaamSnapshot {
  board: (DaamPiece | null)[][];
  turn: PlayerColor;
  chainSquare: DaamCoord | null;
  pliesSinceProgress: number;
  lastMove: DaamMove | null;
  capturedByWhite: number;
  capturedByBlack: number;
  history: string[];
}

export interface DaamGameState {
  gameId: "daam";
  boardSize: DaamBoardSize;
  mandatoryCapture: boolean;
  board: (DaamPiece | null)[][];
  turn: PlayerColor;
  status: BoardGameStatus;
  winner: PlayerColor | null;
  /** Non-null while a piece is mid-multi-jump chain */
  chainSquare: DaamCoord | null;
  pliesSinceProgress: number;
  lastMove: DaamMove | null;
  capturedByWhite: number;
  capturedByBlack: number;
  history: string[];
  undoStack: DaamSnapshot[];
}

export function coordKey(c: DaamCoord): string {
  return `${c.row},${c.col}`;
}

export function formatDaamCoord(c: DaamCoord, boardSize: DaamBoardSize): string {
  const file = String.fromCharCode(97 + c.col);
  const rank = boardSize - c.row;
  return `${file}${rank}`;
}
