import {
  chessPlugin,
  INITIAL_CHESS_FEN,
  isChessPromotionMove,
} from "../src/lib/board-engine/games/chess";
import type { Difficulty } from "../src/lib/board-engine/types";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function testInitialFenAndLegalMoves() {
  const state = chessPlugin.initGame();
  assert(state.fen === INITIAL_CHESS_FEN, "Initial FEN matches standard starting position");
  const legal = chessPlugin.getLegalMoves(state);
  assert(legal.length === 20, `Expected 20 opening legal moves, got ${legal.length}`);
  console.log("PASS [1/6]: Initial FEN and 20 opening legal moves verified.");
}

function testScholarsMate() {
  let state = chessPlugin.initGame();
  const sequence: Array<[{ from: string; to: string }]> = [
    [{ from: "e2", to: "e4" }],
    [{ from: "e7", to: "e5" }],
    [{ from: "d1", to: "h5" }],
    [{ from: "b8", to: "c6" }],
    [{ from: "f1", to: "c4" }],
    [{ from: "g8", to: "f6" }],
    [{ from: "h5", to: "f7" }],
  ];

  let lastResult = null;
  for (const [move] of sequence) {
    lastResult = chessPlugin.applyMove(state, move as Parameters<typeof chessPlugin.applyMove>[1]);
    assert(lastResult.ok, `Move ${move.from}->${move.to} must succeed`);
    state = lastResult.state;
  }

  assert(
    state.status === "checkmate" && state.winner === "w" && lastResult?.isGameOver,
    "Scholar's Mate must result in checkmate for White"
  );
  console.log("PASS [2/6]: Scholar's Mate checkmate detection verified.");
}

function testCastling() {
  const castleFen = "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1";
  const state = chessPlugin.initGame(castleFen);
  const res = chessPlugin.applyMove(state, { from: "e1", to: "g1" });
  assert(res.ok && res.isCastle && res.san === "O-O", "Kingside castling O-O must succeed");
  console.log("PASS [3/6]: Castling (O-O) verified.");
}

function testPawnPromotion() {
  const promoFen = "k7/4P3/8/8/8/8/8/4K3 w - - 0 1";
  const state = chessPlugin.initGame(promoFen);
  assert(
    isChessPromotionMove(state, "e7", "e8"),
    "e7->e8 must be detected as a promotion move"
  );
  const res = chessPlugin.applyMove(state, {
    from: "e7",
    to: "e8",
    promotion: "q",
  });
  assert(res.ok && res.isPromotion && res.san === "e8=Q+", "Pawn promotion to Queen verified");
  console.log("PASS [4/6]: Pawn promotion (e8=Q+) verified.");
}

function testStalemateAndInsufficientDraw() {
  // Stalemate: Black king on h8, White queen on g6, White king on f7 -> Black to move has 0 legal moves
  const stalemateFen = "7k/5K2/6Q1/8/8/8/8/8 b - - 0 1";
  const stale = chessPlugin.initGame(stalemateFen);
  assert(
    stale.status === "stalemate" && stale.drawReason === "stalemate",
    "Stalemate position must be detected"
  );

  // Insufficient material: K vs K
  const drawFen = "4k3/8/8/8/8/8/8/4K3 w - - 0 1";
  const draw = chessPlugin.initGame(drawFen);
  assert(
    draw.status === "draw" && draw.drawReason === "insufficient",
    "King vs King insufficient material draw must be detected"
  );
  console.log("PASS [5/6]: Stalemate and insufficient material draw detection verified.");
}

function testBotLegalityAndSpeed() {
  const levels: Difficulty[] = ["easy", "medium", "hard"];
  const midGameFen =
    "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3";

  for (const level of levels) {
    const state = chessPlugin.initGame(midGameFen);
    const t0 = Date.now();
    const botMove = chessPlugin.getBotMove(state, level);
    const elapsed = Date.now() - t0;

    assert(botMove !== null, `Bot (${level}) must return a move`);
    const applied = chessPlugin.applyMove(state, botMove);
    assert(applied.ok, `Bot (${level}) move must be 100% legal`);
    assert(
      elapsed < 1000,
      `Bot (${level}) response time must be < 1000ms (took ${elapsed}ms)`
    );
    console.log(
      `   Bot [${level}]: played ${applied.san} in ${elapsed}ms (legal).`
    );
  }
  console.log("PASS [6/6]: Bot legality & speed (<1s) across easy/medium/hard verified.");
}

testInitialFenAndLegalMoves();
testScholarsMate();
testCastling();
testPawnPromotion();
testStalemateAndInsufficientDraw();
testBotLegalityAndSpeed();

console.log("\nALL 6 CHESS ENGINE VERIFICATION TESTS PASSED!");
