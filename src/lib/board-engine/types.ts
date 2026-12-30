export type PlayerColor = "w" | "b";

export type Difficulty = "easy" | "medium" | "hard";

export type BoardGameMode = "ai" | "local";

export type BoardGameStatus =
  | "playing"
  | "check"
  | "checkmate"
  | "stalemate"
  | "draw";

export interface BoardMoveResult<TState = unknown> {
  ok: boolean;
  state: TState;
  san?: string;
  captured?: string;
  isCheck?: boolean;
  isCastle?: boolean;
  isPromotion?: boolean;
  isGameOver?: boolean;
  winner?: PlayerColor | null;
}

export interface BoardGamePlugin<TState, TMove> {
  readonly id: string;
  readonly nameEn: string;
  readonly nameSi: string;
  initGame(initialPosition?: string): TState;
  getLegalMoves(state: TState, from?: string): TMove[];
  applyMove(state: TState, move: TMove): BoardMoveResult<TState>;
  undoMove(state: TState): TState;
  getBotMove(state: TState, difficulty: Difficulty): TMove | null;
}
