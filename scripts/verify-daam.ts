import {
  applyDaamMove,
  countDaamPieces,
  type DaamGameState,
  type DaamPiece,
  getDaamBotMove,
  getDaamLegalMoves,
  initDaamGame,
} from "../src/lib/board-engine/games/daam";
import type { Difficulty } from "../src/lib/board-engine/types";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function emptyBoard(size: 8 | 10 | 12): (DaamPiece | null)[][] {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => null)
  );
}

function testInitialCounts() {
  const g8 = initDaamGame({ boardSize: 8 });
  const c8 = countDaamPieces(g8.board);
  assert(c8.w === 12 && c8.b === 12, `8x8 expected 12v12, got ${c8.w}v${c8.b}`);

  const g10 = initDaamGame({ boardSize: 10 });
  const c10 = countDaamPieces(g10.board);
  assert(c10.w === 20 && c10.b === 20, `10x10 expected 20v20, got ${c10.w}v${c10.b}`);

  const g12 = initDaamGame({ boardSize: 12 });
  const c12 = countDaamPieces(g12.board);
  assert(c12.w === 30 && c12.b === 30, `12x12 expected 30v30, got ${c12.w}v${c12.b}`);
  assert(
    g12.board[5].every((cell) => cell === null) &&
      g12.board[6].every((cell) => cell === null),
    "12x12 middle 2 rows (rows 5 & 6) must be completely empty"
  );
  assert(
    getDaamLegalMoves(g12).length === 11,
    `12x12 expected 11 opening White legal moves, got ${getDaamLegalMoves(g12).length}`
  );
  console.log("PASS [1/8]: Initial counts (8x8: 12v12, 10x10: 20v20, 12x12: 30v30 + empty rows 5 & 6) verified.");
}

function testMandatoryCaptureEnforcement() {
  const board = emptyBoard(8);
  board[5][2] = { id: "w_1", color: "w", isKing: false };
  board[5][6] = { id: "w_2", color: "w", isKing: false };
  board[4][3] = { id: "b_1", color: "b", isKing: false };

  const forcedState: DaamGameState = {
    ...initDaamGame({ boardSize: 8, mandatoryCapture: true }),
    board,
    turn: "w",
  };
  const forcedMoves = getDaamLegalMoves(forcedState);
  assert(
    forcedMoves.length === 1 && forcedMoves[0].captured !== null,
    "Mandatory capture ON must allow ONLY the capture move"
  );

  const optionalState: DaamGameState = {
    ...forcedState,
    mandatoryCapture: false,
  };
  const optionalMoves = getDaamLegalMoves(optionalState);
  assert(
    optionalMoves.length > 1,
    "Mandatory capture OFF must allow quiet moves alongside capture"
  );
  console.log("PASS [2/7]: Mandatory capture ON/OFF enforcement verified.");
}

function testMultiJumpChain() {
  const board = emptyBoard(8);
  board[6][1] = { id: "w_1", color: "w", isKing: false };
  board[5][2] = { id: "b_1", color: "b", isKing: false };
  board[3][4] = { id: "b_2", color: "b", isKing: false };
  board[0][7] = { id: "b_3", color: "b", isKing: false }; // Keep black alive after 2 jumps

  const state: DaamGameState = {
    ...initDaamGame({ boardSize: 8, mandatoryCapture: true }),
    board,
    turn: "w",
  };

  // Jump 1: (6,1) -> (4,3) capturing (5,2)
  const r1 = applyDaamMove(state, {
    from: { row: 6, col: 1 },
    to: { row: 4, col: 3 },
    captured: { row: 5, col: 2 },
  });
  assert(r1.ok, "First jump succeeded");
  assert(
    r1.state.turn === "w" &&
      r1.state.chainSquare?.row === 4 &&
      r1.state.chainSquare?.col === 3,
    "Turn must stay locked on (4,3) for forced multi-jump continuation"
  );

  // Jump 2: (4,3) -> (2,5) capturing (3,4)
  const r2 = applyDaamMove(r1.state, {
    from: { row: 4, col: 3 },
    to: { row: 2, col: 5 },
    captured: { row: 3, col: 4 },
  });
  assert(r2.ok, "Second jump succeeded");
  assert(
    r2.state.chainSquare === null && r2.state.turn === "b",
    "Chain clears and turn passes to Black after final jump"
  );
  assert(r2.state.capturedByWhite === 2, "White captured 2 pieces in the chain");
  console.log("PASS [3/7]: Multi-jump chain continuation verified.");
}

function testKingPromotion() {
  const board = emptyBoard(8);
  board[1][2] = { id: "w_1", color: "w", isKing: false };
  board[7][0] = { id: "b_1", color: "b", isKing: false };

  const state: DaamGameState = {
    ...initDaamGame({ boardSize: 8 }),
    board,
    turn: "w",
  };
  const res = applyDaamMove(state, {
    from: { row: 1, col: 2 },
    to: { row: 0, col: 3 },
    captured: null,
  });
  assert(res.ok && res.isPromotion, "Reaching row 0 promotes White man to King");
  assert(res.state.board[0][3]?.isKing === true, "Landed piece is crowned King");
  console.log("PASS [4/7]: King promotion verified.");
}

function testFlyingKingCapture10x10() {
  const board = emptyBoard(10);
  board[8][1] = { id: "w_k", color: "w", isKing: true };
  board[5][4] = { id: "b_1", color: "b", isKing: false }; // 3 diagonal squares away!
  board[0][9] = { id: "b_2", color: "b", isKing: false }; // Keep black alive

  const state: DaamGameState = {
    ...initDaamGame({ boardSize: 10, mandatoryCapture: true }),
    board,
    turn: "w",
  };
  const legal = getDaamLegalMoves(state);
  // Flying king from (8,1) jumping (5,4) can land on (4,5), (3,6), (2,7), (1,8)
  assert(
    legal.length === 4,
    `Expected 4 flying-king landing squares beyond (5,4), got ${legal.length}`
  );
  const res = applyDaamMove(state, {
    from: { row: 8, col: 1 },
    to: { row: 2, col: 7 },
    captured: { row: 5, col: 4 },
  });
  assert(res.ok && res.state.board[5][4] === null && res.state.board[2][7]?.isKing, "Flying King long-range capture executed cleanly");
  console.log("PASS [5/8]: 10x10 Flying King long-range diagonal capture verified.");
}

function testFlyingKingCapture12x12() {
  const board = emptyBoard(12);
  board[10][1] = { id: "w_k", color: "w", isKing: true };
  board[6][5] = { id: "b_1", color: "b", isKing: false }; // 4 diagonal squares away!
  board[0][11] = { id: "b_2", color: "b", isKing: false };

  const state: DaamGameState = {
    ...initDaamGame({ boardSize: 12, mandatoryCapture: true }),
    board,
    turn: "w",
  };
  const legal = getDaamLegalMoves(state);
  // Landing squares beyond (6,5): (5,6), (4,7), (3,8), (2,9), (1,10) -> 5 squares
  assert(
    legal.length === 5,
    `Expected 5 flying-king landing squares on 12x12, got ${legal.length}`
  );
  const res = applyDaamMove(state, {
    from: { row: 10, col: 1 },
    to: { row: 2, col: 9 },
    captured: { row: 6, col: 5 },
  });
  assert(res.ok && res.state.board[6][5] === null && res.state.board[2][9]?.isKing, "12x12 Flying King capture succeeded");
  console.log("PASS [6/8]: 12x12 Flying King long-range diagonal capture verified.");
}

function testWinOnElimination() {
  const board = emptyBoard(8);
  board[4][3] = { id: "w_1", color: "w", isKing: false };
  board[3][4] = { id: "b_1", color: "b", isKing: false };

  const state: DaamGameState = {
    ...initDaamGame({ boardSize: 8 }),
    board,
    turn: "w",
  };
  const res = applyDaamMove(state, {
    from: { row: 4, col: 3 },
    to: { row: 2, col: 5 },
    captured: { row: 3, col: 4 },
  });
  assert(
    res.ok && res.isGameOver && res.state.winner === "w",
    "Capturing final opponent piece wins immediately"
  );
  console.log("PASS [6/7]: Win / elimination detection verified.");
}

function testBotLegalityAndSpeed() {
  const levels: Difficulty[] = ["easy", "medium", "hard"];
  for (const size of [8, 10, 12] as const) {
    for (const level of levels) {
      let state = initDaamGame({ boardSize: size, mandatoryCapture: true });
      // White makes 1 opening move so Black AI responds
      const wFirst = getDaamLegalMoves(state)[0];
      state = applyDaamMove(state, wFirst).state;

      const t0 = Date.now();
      const botMove = getDaamBotMove(state, level);
      const elapsed = Date.now() - t0;

      assert(botMove !== null, `Daam ${size}x${size} bot (${level}) must return a move`);
      const applied = applyDaamMove(state, botMove);
      assert(applied.ok, `Daam ${size}x${size} bot (${level}) move must be legal`);
      assert(elapsed < 1000, `Daam ${size}x${size} bot (${level}) must respond < 1000ms (took ${elapsed}ms)`);
      console.log(`   Daam ${size}x${size} [${level}]: ${applied.san} in ${elapsed}ms`);
    }
  }
  console.log("PASS [8/8]: Bot legality & speed (<1s) verified across 8x8, 10x10 & 12x12 for easy/medium/hard.");
}

testInitialCounts();
testMandatoryCaptureEnforcement();
testMultiJumpChain();
testKingPromotion();
testFlyingKingCapture10x10();
testFlyingKingCapture12x12();
testWinOnElimination();
testBotLegalityAndSpeed();

console.log("\nALL 8 DAAM ENGINE VERIFICATION TESTS PASSED!");
