import { Chess, type PieceSymbol, type Square } from "chess.js";
import type {
  BoardGameStatus,
  BoardMoveResult,
  PlayerColor,
} from "../../types";

export const INITIAL_CHESS_FEN =
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export type PromotionPiece = "q" | "r" | "b" | "n";

export interface ChessMoveInput {
  from: Square;
  to: Square;
  promotion?: PromotionPiece;
}

export interface ChessLegalMove {
  from: Square;
  to: Square;
  san: string;
  flags: string;
  captured?: PieceSymbol;
  promotion?: PromotionPiece;
}

export interface ChessGameState {
  fen: string;
  turn: PlayerColor;
  status: BoardGameStatus;
  drawReason:
    | "stalemate"
    | "threefold"
    | "insufficient"
    | "fifty_move"
    | null;
  winner: PlayerColor | null;
  lastMove: { from: Square; to: Square; san: string } | null;
  history: string[];
  fenHistory: string[];
  capturedByWhite: PieceSymbol[];
  capturedByBlack: PieceSymbol[];
  kingInCheckSquare: Square | null;
}

const STARTING_COUNTS: Record<PieceSymbol, number> = {
  p: 8,
  n: 2,
  b: 2,
  r: 2,
  q: 1,
  k: 1,
};

const CAPTURE_SORT_ORDER: Record<PieceSymbol, number> = {
  q: 0,
  r: 1,
  b: 2,
  n: 3,
  p: 4,
  k: 5,
};

function computeCapturedPieces(chess: Chess): {
  capturedByWhite: PieceSymbol[];
  capturedByBlack: PieceSymbol[];
} {
  const presentWhite: Record<PieceSymbol, number> = {
    p: 0,
    n: 0,
    b: 0,
    r: 0,
    q: 0,
    k: 0,
  };
  const presentBlack: Record<PieceSymbol, number> = {
    p: 0,
    n: 0,
    b: 0,
    r: 0,
    q: 0,
    k: 0,
  };

  for (const row of chess.board()) {
    for (const cell of row) {
      if (!cell) continue;
      if (cell.color === "w") presentWhite[cell.type] += 1;
      else presentBlack[cell.type] += 1;
    }
  }

  const capturedByWhite: PieceSymbol[] = [];
  const capturedByBlack: PieceSymbol[] = [];

  (["q", "r", "b", "n", "p"] as PieceSymbol[]).forEach((piece) => {
    const missingBlack = Math.max(0, STARTING_COUNTS[piece] - presentBlack[piece]);
    for (let i = 0; i < missingBlack; i += 1) capturedByWhite.push(piece);

    const missingWhite = Math.max(0, STARTING_COUNTS[piece] - presentWhite[piece]);
    for (let i = 0; i < missingWhite; i += 1) capturedByBlack.push(piece);
  });

  capturedByWhite.sort((a, b) => CAPTURE_SORT_ORDER[a] - CAPTURE_SORT_ORDER[b]);
  capturedByBlack.sort((a, b) => CAPTURE_SORT_ORDER[a] - CAPTURE_SORT_ORDER[b]);

  return { capturedByWhite, capturedByBlack };
}

function findKingSquare(chess: Chess, color: PlayerColor): Square | null {
  for (const row of chess.board()) {
    for (const cell of row) {
      if (cell && cell.type === "k" && cell.color === color) {
        return cell.square;
      }
    }
  }
  return null;
}

function buildStateFromChess(
  chess: Chess,
  history: string[],
  fenHistory: string[],
  lastMove: { from: Square; to: Square; san: string } | null
): ChessGameState {
  const turn = chess.turn() as PlayerColor;
  let status: BoardGameStatus = "playing";
  let drawReason: ChessGameState["drawReason"] = null;
  let winner: PlayerColor | null = null;
  let kingInCheckSquare: Square | null = null;

  if (chess.isCheckmate()) {
    status = "checkmate";
    winner = turn === "w" ? "b" : "w";
    kingInCheckSquare = findKingSquare(chess, turn);
  } else if (chess.isStalemate()) {
    status = "stalemate";
    drawReason = "stalemate";
  } else if (chess.isDraw()) {
    status = "draw";
    if (chess.isThreefoldRepetition()) drawReason = "threefold";
    else if (chess.isInsufficientMaterial()) drawReason = "insufficient";
    else drawReason = "fifty_move";
  } else if (chess.inCheck()) {
    status = "check";
    kingInCheckSquare = findKingSquare(chess, turn);
  }

  const { capturedByWhite, capturedByBlack } = computeCapturedPieces(chess);

  return {
    fen: chess.fen(),
    turn,
    status,
    drawReason,
    winner,
    lastMove,
    history,
    fenHistory,
    capturedByWhite,
    capturedByBlack,
    kingInCheckSquare,
  };
}

export function initChessGame(initialFen?: string): ChessGameState {
  const chess = initialFen ? new Chess(initialFen) : new Chess();
  return buildStateFromChess(chess, [], [chess.fen()], null);
}

export function getChessLegalMoves(
  state: ChessGameState,
  from?: Square
): ChessLegalMove[] {
  const chess = new Chess(state.fen);
  const raw = from
    ? chess.moves({ square: from, verbose: true })
    : chess.moves({ verbose: true });

  return raw.map((m) => ({
    from: m.from as Square,
    to: m.to as Square,
    san: m.san,
    flags: m.flags,
    captured: m.captured,
    promotion: m.promotion as PromotionPiece | undefined,
  }));
}

export function isChessPromotionMove(
  state: ChessGameState,
  from: Square,
  to: Square
): boolean {
  const moves = getChessLegalMoves(state, from);
  return moves.some((m) => m.to === to && Boolean(m.promotion));
}

export function applyChessMove(
  state: ChessGameState,
  move: ChessMoveInput
): BoardMoveResult<ChessGameState> {
  const chess = new Chess(state.fen);
  try {
    const result = chess.move({
      from: move.from,
      to: move.to,
      promotion: move.promotion,
    });

    if (!result) {
      return { ok: false, state };
    }

    const nextHistory = [...state.history, result.san];
    const nextFenHistory = [...state.fenHistory, chess.fen()];
    const nextState = buildStateFromChess(chess, nextHistory, nextFenHistory, {
      from: result.from as Square,
      to: result.to as Square,
      san: result.san,
    });

    const isCastle = result.flags.includes("k") || result.flags.includes("q");
    const isPromotion = Boolean(result.promotion);
    const isGameOver =
      nextState.status === "checkmate" ||
      nextState.status === "stalemate" ||
      nextState.status === "draw";

    return {
      ok: true,
      state: nextState,
      san: result.san,
      captured: result.captured,
      isCheck: nextState.status === "check" || nextState.status === "checkmate",
      isCastle,
      isPromotion,
      isGameOver,
      winner: nextState.winner,
    };
  } catch {
    return { ok: false, state };
  }
}

export function undoChessMove(state: ChessGameState): ChessGameState {
  if (state.fenHistory.length <= 1) {
    return state;
  }

  const nextFenHistory = state.fenHistory.slice(0, -1);
  const nextHistory = state.history.slice(0, -1);
  const prevFen = nextFenHistory[nextFenHistory.length - 1];
  const chess = new Chess(prevFen);

  return buildStateFromChess(chess, nextHistory, nextFenHistory, null);
}
