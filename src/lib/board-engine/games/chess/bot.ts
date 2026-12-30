import { Chess, type Move, type PieceSymbol, type Square } from "chess.js";
import type { Difficulty } from "../../types";
import type { ChessGameState, ChessMoveInput, PromotionPiece } from "./engine";

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-Square Tables from White's perspective (rank 8 at index 0 .. rank 1 at index 7)
const PST_PAWN = [
  0, 0, 0, 0, 0, 0, 0, 0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5, 5, 10, 25, 25, 10, 5, 5,
  0, 0, 0, 20, 20, 0, 0, 0,
  5, -5, -10, 0, 0, -10, -5, 5,
  5, 10, 10, -20, -20, 10, 10, 5,
  0, 0, 0, 0, 0, 0, 0, 0,
];

const PST_KNIGHT = [
  -50, -40, -30, -30, -30, -30, -40, -50,
  -40, -20, 0, 0, 0, 0, -20, -40,
  -30, 0, 10, 15, 15, 10, 0, -30,
  -30, 5, 15, 20, 20, 15, 5, -30,
  -30, 0, 15, 20, 20, 15, 0, -30,
  -30, 5, 10, 15, 15, 10, 5, -30,
  -40, -20, 0, 5, 5, 0, -20, -40,
  -50, -40, -30, -30, -30, -30, -40, -50,
];

const PST_BISHOP = [
  -20, -10, -10, -10, -10, -10, -10, -20,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -10, 0, 5, 10, 10, 5, 0, -10,
  -10, 5, 5, 10, 10, 5, 5, -10,
  -10, 0, 10, 10, 10, 10, 0, -10,
  -10, 10, 10, 10, 10, 10, 10, -10,
  -10, 5, 0, 0, 0, 0, 5, -10,
  -20, -10, -10, -10, -10, -10, -10, -20,
];

const PST_ROOK = [
  0, 0, 0, 0, 0, 0, 0, 0,
  5, 10, 10, 10, 10, 10, 10, 5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  0, 0, 0, 5, 5, 0, 0, 0,
];

const PST_QUEEN = [
  -20, -10, -10, -5, -5, -10, -10, -20,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -10, 0, 5, 5, 5, 5, 0, -10,
  -5, 0, 5, 5, 5, 5, 0, -5,
  0, 0, 5, 5, 5, 5, 0, -5,
  -10, 5, 5, 5, 5, 5, 0, -10,
  -10, 0, 5, 0, 0, 0, 0, -10,
  -20, -10, -10, -5, -5, -10, -10, -20,
];

const PST_KING = [
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -20, -30, -30, -40, -40, -30, -30, -20,
  -10, -20, -20, -20, -20, -20, -20, -10,
  20, 20, 0, 0, 0, 0, 20, 20,
  20, 30, 10, 0, 0, 10, 30, 20,
];

const PST_BY_TYPE: Record<PieceSymbol, readonly number[]> = {
  p: PST_PAWN,
  n: PST_KNIGHT,
  b: PST_BISHOP,
  r: PST_ROOK,
  q: PST_QUEEN,
  k: PST_KING,
};

/**
 * Fast static board evaluation (does not regenerate legal moves at leaves).
 */
function evaluateStatic(chess: Chess, usePst: boolean): number {
  const board = chess.board();
  let score = 0;

  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const cell = board[r][c];
      if (!cell) continue;

      const base = PIECE_VALUES[cell.type];
      let positional = 0;

      if (usePst) {
        const pstIdx = cell.color === "w" ? r * 8 + c : (7 - r) * 8 + c;
        positional = PST_BY_TYPE[cell.type][pstIdx];
      } else if ((r === 3 || r === 4) && (c === 3 || c === 4)) {
        positional = 18;
      }

      score += cell.color === "w" ? base + positional : -(base + positional);
    }
  }

  return score;
}

function movePriority(m: Move): number {
  let s = 0;
  if (m.captured) {
    s += 10 * PIECE_VALUES[m.captured] - PIECE_VALUES[m.piece];
  }
  if (m.promotion) s += 800;
  return s;
}

function orderMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => movePriority(b) - movePriority(a));
}

function minimax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizingWhite: boolean,
  usePst: boolean,
  deadline: number
): number {
  if (depth === 0 || Date.now() >= deadline) {
    return evaluateStatic(chess, usePst);
  }

  const rawMoves = chess.moves({ verbose: true });
  if (rawMoves.length === 0) {
    if (chess.inCheck()) {
      return maximizingWhite ? -100000 - depth : 100000 + depth;
    }
    return 0; // Stalemate
  }

  const moves = depth >= 2 ? orderMoves(rawMoves) : rawMoves;

  if (maximizingWhite) {
    let best = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const val = minimax(
        chess,
        depth - 1,
        alpha,
        beta,
        false,
        usePst,
        deadline
      );
      chess.undo();
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of moves) {
      chess.move(move);
      const val = minimax(
        chess,
        depth - 1,
        alpha,
        beta,
        true,
        usePst,
        deadline
      );
      chess.undo();
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

/**
 * Original TypeScript Chess AI (no Stockfish / GPL code):
 * - easy: random + simple capture preference
 * - medium: depth-2 Minimax Alpha-Beta (material + center control)
 * - hard: depth-3 Minimax Alpha-Beta with MVV-LVA ordering + Piece-Square Tables
 */
export function getChessBotMove(
  state: ChessGameState,
  difficulty: Difficulty
): ChessMoveInput | null {
  const chess = new Chess(state.fen);
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) return null;

  // Easy: prefer captures 55% of the time, otherwise random legal move
  if (difficulty === "easy") {
    const captures = moves.filter((m) => Boolean(m.captured));
    const pool =
      captures.length > 0 && Math.random() < 0.55 ? captures : moves;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    return {
      from: chosen.from as Square,
      to: chosen.to as Square,
      promotion: (chosen.promotion as PromotionPiece | undefined) ?? undefined,
    };
  }

  const depth = difficulty === "hard" ? 3 : 2;
  const usePst = difficulty === "hard";
  const maximizingWhite = chess.turn() === "w";
  const ordered = orderMoves(moves);
  const deadline = Date.now() + (difficulty === "hard" ? 650 : 350);

  let bestMove = ordered[0];
  let bestScore = maximizingWhite ? -Infinity : Infinity;
  let alpha = -Infinity;
  let beta = Infinity;

  for (const move of ordered) {
    chess.move(move);
    const val = minimax(
      chess,
      depth - 1,
      alpha,
      beta,
      !maximizingWhite,
      usePst,
      deadline
    );
    chess.undo();

    const jitter = difficulty === "medium" ? (Math.random() - 0.5) * 8 : 0;
    const effectiveVal = val + jitter;

    if (maximizingWhite) {
      if (effectiveVal > bestScore) {
        bestScore = effectiveVal;
        bestMove = move;
      }
      if (bestScore > alpha) alpha = bestScore;
    } else {
      if (effectiveVal < bestScore) {
        bestScore = effectiveVal;
        bestMove = move;
      }
      if (bestScore < beta) beta = bestScore;
    }
  }

  return {
    from: bestMove.from as Square,
    to: bestMove.to as Square,
    promotion: (bestMove.promotion as PromotionPiece | undefined) ?? undefined,
  };
}
