import type { Difficulty } from "../../types";
import { applyDaamMove, getDaamLegalMoves } from "./rules";
import type { DaamGameState, DaamMove } from "./types";

function evaluateDaamState(state: DaamGameState): number {
  if (state.status === "checkmate") {
    return state.winner === "w" ? 100000 : -100000;
  }
  if (state.status === "draw") {
    return 0;
  }

  const size = state.boardSize;
  const centerLow = Math.floor(size / 2) - 1;
  const centerHigh = Math.floor(size / 2);
  let score = 0;

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const piece = state.board[r][c];
      if (!piece) continue;

      let value = piece.isKing ? 350 : 100;

      // Center control bonus
      if (r >= centerLow && r <= centerHigh && c >= centerLow && c <= centerHigh) {
        value += 16;
      }

      // Back-rank defense & forward advancement for men
      if (!piece.isKing) {
        if (piece.color === "w") {
          if (r === size - 1) value += 18; // Guarding back rank
          value += (size - 1 - r) * 4;
        } else {
          if (r === 0) value += 18;
          value += r * 4;
        }
      }

      score += piece.color === "w" ? value : -value;
    }
  }

  return score;
}

function orderDaamMoves(moves: readonly DaamMove[]): DaamMove[] {
  return [...moves].sort((a, b) => {
    const aCap = a.captured ? 1 : 0;
    const bCap = b.captured ? 1 : 0;
    return bCap - aCap;
  });
}

function minimaxDaam(
  state: DaamGameState,
  depth: number,
  alpha: number,
  beta: number,
  deadline: number
): number {
  if (depth === 0 || state.status !== "playing" || Date.now() >= deadline) {
    return evaluateDaamState(state);
  }

  const moves = orderDaamMoves(getDaamLegalMoves(state));
  if (moves.length === 0) {
    return state.turn === "w" ? -100000 : 100000;
  }

  const maximizingWhite = state.turn === "w";

  if (maximizingWhite) {
    let best = -Infinity;
    for (const move of moves) {
      const res = applyDaamMove(state, move);
      if (!res.ok) continue;
      // Don't burn extra depth during forced multi-jump chain
      const nextDepth = res.state.chainSquare ? depth : depth - 1;
      const val = minimaxDaam(res.state, nextDepth, alpha, beta, deadline);
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of moves) {
      const res = applyDaamMove(state, move);
      if (!res.ok) continue;
      const nextDepth = res.state.chainSquare ? depth : depth - 1;
      const val = minimaxDaam(res.state, nextDepth, alpha, beta, deadline);
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

/**
 * Smart Daam Bot AI (3 levels):
 * - easy: legal random + prefers captures/multi-jumps
 * - medium: depth-2 Minimax Alpha-Beta
 * - hard: depth-4 Minimax Alpha-Beta with capture-first ordering + 650ms time budget
 */
export function getDaamBotMove(
  state: DaamGameState,
  difficulty: Difficulty
): DaamMove | null {
  const moves = getDaamLegalMoves(state);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];

  if (difficulty === "easy") {
    const captures = moves.filter((m) => m.captured !== null);
    const pool =
      captures.length > 0 && Math.random() < 0.75 ? captures : moves;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  const depth = difficulty === "hard" ? 4 : 2;
  const ordered = orderDaamMoves(moves);
  const maximizingWhite = state.turn === "w";
  const deadline = Date.now() + (difficulty === "hard" ? 650 : 300);

  let bestMove = ordered[0];
  let bestScore = maximizingWhite ? -Infinity : Infinity;
  let alpha = -Infinity;
  let beta = Infinity;

  for (const move of ordered) {
    const res = applyDaamMove(state, move);
    if (!res.ok) continue;
    const nextDepth = res.state.chainSquare ? depth : depth - 1;
    const val = minimaxDaam(res.state, nextDepth, alpha, beta, deadline);
    const jitter = difficulty === "medium" ? (Math.random() - 0.5) * 6 : 0;
    const effective = val + jitter;

    if (maximizingWhite) {
      if (effective > bestScore) {
        bestScore = effective;
        bestMove = move;
      }
      if (bestScore > alpha) alpha = bestScore;
    } else {
      if (effective < bestScore) {
        bestScore = effective;
        bestMove = move;
      }
      if (bestScore < beta) beta = bestScore;
    }
  }

  return bestMove;
}
