import type {
  BoardGameStatus,
  BoardMoveResult,
  PlayerColor,
} from "../../types";
import {
  type DaamBoardSize,
  type DaamCoord,
  type DaamGameState,
  type DaamMove,
  type DaamPiece,
  type DaamSnapshot,
  formatDaamCoord,
} from "./types";

const ALL_DIAGS: readonly [number, number][] = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

const DRAW_PLY_LIMIT = 40;

function cloneBoard(
  board: readonly (readonly (DaamPiece | null)[])[]
): (DaamPiece | null)[][] {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function inBounds(row: number, col: number, size: number): boolean {
  return row >= 0 && row < size && col >= 0 && col < size;
}

export function createInitialDaamBoard(
  boardSize: DaamBoardSize
): (DaamPiece | null)[][] {
  const board: (DaamPiece | null)[][] = Array.from({ length: boardSize }, () =>
    Array.from({ length: boardSize }, () => null)
  );

  const rowsPerSide = (boardSize - 2) / 2;
  let blackIdx = 1;
  let whiteIdx = 1;

  for (let r = 0; r < rowsPerSide; r += 1) {
    for (let c = 0; c < boardSize; c += 1) {
      if ((r + c) % 2 === 1) {
        board[r][c] = { id: `b_${blackIdx++}`, color: "b", isKing: false };
      }
    }
  }

  for (let r = boardSize - rowsPerSide; r < boardSize; r += 1) {
    for (let c = 0; c < boardSize; c += 1) {
      if ((r + c) % 2 === 1) {
        board[r][c] = { id: `w_${whiteIdx++}`, color: "w", isKing: false };
      }
    }
  }

  return board;
}

export function initDaamGame(options?: {
  boardSize?: DaamBoardSize;
  mandatoryCapture?: boolean;
}): DaamGameState {
  const boardSize = options?.boardSize ?? 12;
  const mandatoryCapture = options?.mandatoryCapture ?? true;

  return {
    gameId: "daam",
    boardSize,
    mandatoryCapture,
    board: createInitialDaamBoard(boardSize),
    turn: "w",
    status: "playing",
    winner: null,
    chainSquare: null,
    pliesSinceProgress: 0,
    lastMove: null,
    capturedByWhite: 0,
    capturedByBlack: 0,
    history: [],
    undoStack: [],
  };
}

export function getCapturesForPiece(
  board: readonly (readonly (DaamPiece | null)[])[],
  boardSize: DaamBoardSize,
  from: DaamCoord
): DaamMove[] {
  const piece = board[from.row]?.[from.col];
  if (!piece) return [];

  const moves: DaamMove[] = [];
  const isInternational = boardSize >= 10;
  const forwardDr = piece.color === "w" ? -1 : 1;

  // Flying King (10x10 & 12x12 International / Sri Lankan Village Daam)
  if (piece.isKing && isInternational) {
    for (const [dr, dc] of ALL_DIAGS) {
      let r = from.row + dr;
      let c = from.col + dc;
      let enemyCoord: DaamCoord | null = null;

      while (inBounds(r, c, boardSize)) {
        const cell = board[r][c];
        if (!cell) {
          if (enemyCoord) {
            moves.push({
              from,
              to: { row: r, col: c },
              captured: enemyCoord,
            });
          }
        } else if (cell.color === piece.color) {
          break; // Blocked by own piece
        } else {
          if (enemyCoord) {
            break; // Cannot jump two consecutive pieces at once
          }
          enemyCoord = { row: r, col: c };
        }
        r += dr;
        c += dc;
      }
    }
    return moves;
  }

  // Standard 1-step jump (8x8 Men/Kings and 10x10 Men)
  const dirs: readonly [number, number][] =
    piece.isKing || isInternational
      ? ALL_DIAGS
      : [
          [forwardDr, -1],
          [forwardDr, 1],
        ];

  for (const [dr, dc] of dirs) {
    const midR = from.row + dr;
    const midC = from.col + dc;
    const landR = from.row + dr * 2;
    const landC = from.col + dc * 2;

    if (!inBounds(landR, landC, boardSize)) continue;
    const midCell = board[midR][midC];
    const landCell = board[landR][landC];

    if (midCell && midCell.color !== piece.color && !landCell) {
      moves.push({
        from,
        to: { row: landR, col: landC },
        captured: { row: midR, col: midC },
      });
    }
  }

  return moves;
}

export function getQuietMovesForPiece(
  board: readonly (readonly (DaamPiece | null)[])[],
  boardSize: DaamBoardSize,
  from: DaamCoord
): DaamMove[] {
  const piece = board[from.row]?.[from.col];
  if (!piece) return [];

  const moves: DaamMove[] = [];
  const isInternational = boardSize >= 10;
  const forwardDr = piece.color === "w" ? -1 : 1;

  // Flying King quiet slide on 10x10 & 12x12
  if (piece.isKing && isInternational) {
    for (const [dr, dc] of ALL_DIAGS) {
      let r = from.row + dr;
      let c = from.col + dc;
      while (inBounds(r, c, boardSize) && !board[r][c]) {
        moves.push({
          from,
          to: { row: r, col: c },
          captured: null,
        });
        r += dr;
        c += dc;
      }
    }
    return moves;
  }

  const dirs: readonly [number, number][] = piece.isKing
    ? ALL_DIAGS
    : [
        [forwardDr, -1],
        [forwardDr, 1],
      ];

  for (const [dr, dc] of dirs) {
    const nr = from.row + dr;
    const nc = from.col + dc;
    if (inBounds(nr, nc, boardSize) && !board[nr][nc]) {
      moves.push({
        from,
        to: { row: nr, col: nc },
        captured: null,
      });
    }
  }

  return moves;
}

export function getDaamLegalMoves(
  state: DaamGameState,
  fromSquare?: DaamCoord
): DaamMove[] {
  if (state.status !== "playing") return [];

  // Mid multi-jump chain: ONLY captures from chainSquare are legal
  if (state.chainSquare) {
    if (
      fromSquare &&
      (fromSquare.row !== state.chainSquare.row ||
        fromSquare.col !== state.chainSquare.col)
    ) {
      return [];
    }
    return getCapturesForPiece(state.board, state.boardSize, state.chainSquare);
  }

  const allCaptures: DaamMove[] = [];
  const allQuiet: DaamMove[] = [];

  for (let r = 0; r < state.boardSize; r += 1) {
    for (let c = 0; c < state.boardSize; c += 1) {
      const cell = state.board[r][c];
      if (!cell || cell.color !== state.turn) continue;
      const coord = { row: r, col: c };
      const caps = getCapturesForPiece(state.board, state.boardSize, coord);
      if (caps.length > 0) allCaptures.push(...caps);
      if (!state.mandatoryCapture || allCaptures.length === 0) {
        allQuiet.push(...getQuietMovesForPiece(state.board, state.boardSize, coord));
      }
    }
  }

  const allowed =
    state.mandatoryCapture && allCaptures.length > 0
      ? allCaptures
      : [...allCaptures, ...allQuiet];

  if (!fromSquare) return allowed;
  return allowed.filter(
    (m) => m.from.row === fromSquare.row && m.from.col === fromSquare.col
  );
}

export function countDaamPieces(
  board: readonly (readonly (DaamPiece | null)[])[]
): { w: number; b: number } {
  let w = 0;
  let b = 0;
  for (const row of board) {
    for (const cell of row) {
      if (!cell) continue;
      if (cell.color === "w") w += 1;
      else b += 1;
    }
  }
  return { w, b };
}

function createSnapshot(state: DaamGameState): DaamSnapshot {
  return {
    board: cloneBoard(state.board),
    turn: state.turn,
    chainSquare: state.chainSquare ? { ...state.chainSquare } : null,
    pliesSinceProgress: state.pliesSinceProgress,
    lastMove: state.lastMove
      ? {
          from: { ...state.lastMove.from },
          to: { ...state.lastMove.to },
          captured: state.lastMove.captured
            ? { ...state.lastMove.captured }
            : null,
        }
      : null,
    capturedByWhite: state.capturedByWhite,
    capturedByBlack: state.capturedByBlack,
    history: [...state.history],
  };
}

export function applyDaamMove(
  state: DaamGameState,
  move: DaamMove
): BoardMoveResult<DaamGameState> {
  const legal = getDaamLegalMoves(state, move.from);
  const matched = legal.find(
    (m) => m.to.row === move.to.row && m.to.col === move.to.col
  );

  if (!matched) {
    return { ok: false, state };
  }

  const snapshot = createSnapshot(state);
  const nextBoard = cloneBoard(state.board);
  const movingPiece = nextBoard[matched.from.row][matched.from.col]!;

  nextBoard[matched.from.row][matched.from.col] = null;
  if (matched.captured) {
    nextBoard[matched.captured.row][matched.captured.col] = null;
  }

  const backRank = movingPiece.color === "w" ? 0 : state.boardSize - 1;
  const justPromoted = !movingPiece.isKing && matched.to.row === backRank;
  const landedPiece: DaamPiece = {
    ...movingPiece,
    isKing: movingPiece.isKing || justPromoted,
  };
  nextBoard[matched.to.row][matched.to.col] = landedPiece;

  const isCapture = matched.captured !== null;
  const nextCapturedByWhite =
    state.capturedByWhite + (isCapture && state.turn === "w" ? 1 : 0);
  const nextCapturedByBlack =
    state.capturedByBlack + (isCapture && state.turn === "b" ? 1 : 0);

  const san = `${formatDaamCoord(matched.from, state.boardSize)}${isCapture ? "x" : "-"}${formatDaamCoord(matched.to, state.boardSize)}${justPromoted ? "=K" : ""}`;
  const nextHistory = [...state.history, san];
  const nextPlies = isCapture || justPromoted ? 0 : state.pliesSinceProgress + 1;

  // Check multi-jump continuation (if capture occurred and piece did not just crown on back rank)
  let nextChain: DaamCoord | null = null;
  if (isCapture && !justPromoted) {
    const followUps = getCapturesForPiece(nextBoard, state.boardSize, matched.to);
    if (followUps.length > 0) {
      nextChain = matched.to;
    }
  }

  const nextTurn: PlayerColor = nextChain
    ? state.turn
    : state.turn === "w"
      ? "b"
      : "w";

  // Check win / draw conditions once turn completes
  let status: BoardGameStatus = "playing";
  let winner: PlayerColor | null = null;

  if (!nextChain) {
    const counts = countDaamPieces(nextBoard);
    if (counts[nextTurn] === 0) {
      status = "checkmate";
      winner = state.turn;
    } else if (nextPlies >= DRAW_PLY_LIMIT) {
      status = "draw";
    } else {
      const probeState: DaamGameState = {
        ...state,
        board: nextBoard,
        turn: nextTurn,
        status: "playing",
        chainSquare: null,
      };
      if (getDaamLegalMoves(probeState).length === 0) {
        status = "checkmate";
        winner = state.turn;
      }
    }
  }

  const nextState: DaamGameState = {
    ...state,
    board: nextBoard,
    turn: nextTurn,
    status,
    winner,
    chainSquare: nextChain,
    pliesSinceProgress: nextPlies,
    lastMove: matched,
    capturedByWhite: nextCapturedByWhite,
    capturedByBlack: nextCapturedByBlack,
    history: nextHistory,
    undoStack: [...state.undoStack, snapshot],
  };

  return {
    ok: true,
    state: nextState,
    san,
    captured: isCapture ? "piece" : undefined,
    isPromotion: justPromoted,
    isGameOver: status === "checkmate" || status === "draw",
    winner,
  };
}

export function undoDaamMove(state: DaamGameState): DaamGameState {
  if (state.undoStack.length === 0) return state;
  const nextStack = state.undoStack.slice(0, -1);
  const prev = state.undoStack[state.undoStack.length - 1];

  return {
    ...state,
    board: cloneBoard(prev.board),
    turn: prev.turn,
    status: "playing",
    winner: null,
    chainSquare: prev.chainSquare ? { ...prev.chainSquare } : null,
    pliesSinceProgress: prev.pliesSinceProgress,
    lastMove: prev.lastMove,
    capturedByWhite: prev.capturedByWhite,
    capturedByBlack: prev.capturedByBlack,
    history: [...prev.history],
    undoStack: nextStack,
  };
}
