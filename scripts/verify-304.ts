import {
  evaluate304TrickWinner,
  getTotalDeckPoints304,
  THREE_OH_FOUR_TARGET_STONES,
  THREE_OH_FOUR_TOTAL_POINTS,
  threeOhFourPlugin,
  type ThreeOhFourState,
} from "../src/lib/card-engine/games/three-oh-four";
import type { Card, PlayedCard } from "../src/lib/card-engine/types";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function testTotalDeckPoints() {
  const total = getTotalDeckPoints304();
  assert(
    total === THREE_OH_FOUR_TOTAL_POINTS && total === 304,
    `Expected total deck points === 304, got ${total}`
  );
  console.log("PASS [1/5]: Total 32-card 304 deck points === 304 verified.");
}

function testBiddingAndAllPassRedeal() {
  let state = threeOhFourPlugin.initMatch("304-bidding-seed");
  assert(state.phase === "bidding", "Match starts in bidding phase");
  assert(state.redealCount === 0, "Initial redealCount is 0");
  const initialDealer = state.dealer;
  const initialHand0 = state.hands[0].map((c) => c.id).join(",");

  // All 4 seats pass -> must trigger deterministic re-deal
  for (let i = 0; i < 4; i += 1) {
    state = threeOhFourPlugin.applyMove(state, {
      type: "pass",
      seat: state.activeSeat,
    });
  }

  assert(state.phase === "bidding", "All-pass re-deal stays in bidding phase");
  assert(state.redealCount === 1, "All-pass re-deal increments redealCount to 1");
  assert(state.dealer !== initialDealer, "Dealer rotates on re-deal");
  assert(
    state.hands[0].map((c) => c.id).join(",") !== initialHand0,
    "Re-deal produces a fresh shuffled deal"
  );

  // Now Seat bids 170, other 3 pass -> enters closed_trump
  const bidder = state.activeSeat;
  state = threeOhFourPlugin.applyMove(state, {
    type: "bid",
    seat: bidder,
    amount: 170,
  });
  for (let i = 0; i < 3; i += 1) {
    state = threeOhFourPlugin.applyMove(state, {
      type: "pass",
      seat: state.activeSeat,
    });
  }

  assert(state.phase === "closed_trump", "Auction winner enters closed_trump phase");
  assert(state.contract === 170 && state.contractSeat === bidder, "Contract recorded accurately");
  console.log("PASS [2/5]: Bidding auction and all-pass deterministic re-deal verified.");
}

function testClosedTrumpRevealAndFollowSuit() {
  const c = (rank: Card["rank"], suit: Card["suit"]): Card => ({
    id: `${rank}_${suit}`,
    rank,
    suit,
  });

  // Closed trump must NOT cut while trumpRevealed === false
  const trick: PlayedCard[] = [
    { seat: 0, card: c("9", "hearts") }, // 20 pts
    { seat: 1, card: c("J", "spades") }, // 30 pts (spades is trump, but closed!)
    { seat: 2, card: c("A", "hearts") }, // 11 pts
    { seat: 3, card: c("7", "hearts") }, // 0 pts
  ];

  const closedEval = evaluate304TrickWinner(trick, "spades", false);
  assert(
    closedEval.winnerSeat === 0 && !closedEval.wasTrumpCut && closedEval.pointsWon === 61,
    "While trump is closed, lead suit 9 of Hearts beats off-suit J of Spades"
  );

  const openEval = evaluate304TrickWinner(trick, "spades", true);
  assert(
    openEval.winnerSeat === 1 && openEval.wasTrumpCut && openEval.pointsWon === 61,
    "Once trump is revealed, J of Spades cuts and wins 61 points"
  );

  // Test reveal_trump move when void in lead suit + follow-suit enforcement
  let state = threeOhFourPlugin.initMatch("304-reveal-seed");
  const bidder = state.activeSeat;
  state = threeOhFourPlugin.applyMove(state, { type: "bid", seat: bidder, amount: 160 });
  for (let i = 0; i < 3; i += 1) {
    state = threeOhFourPlugin.applyMove(state, { type: "pass", seat: state.activeSeat });
  }
  const hiddenCard = state.hands[bidder][0];
  state = threeOhFourPlugin.applyMove(state, {
    type: "select_closed_trump",
    seat: bidder,
    cardId: hiddenCard.id,
  });
  assert(state.phase === "playing" && !state.trumpRevealed, "Playing starts with trump closed");
  assert(state.hands.every((h) => h.length === 8), "Phase 2 deals 8 cards per seat");

  // Construct void scenario for seat 1 to verify reveal_trump is legal
  const voidState: ThreeOhFourState = {
    ...state,
    activeSeat: 1,
    currentTrick: [{ seat: 0, card: c("J", "hearts") }],
    hands: [
      state.hands[0],
      [c("7", "clubs"), c("8", "spades")], // Void in hearts!
      state.hands[2],
      state.hands[3],
    ],
  };
  const voidLegal = threeOhFourPlugin.getLegalMoves(voidState, 1);
  assert(
    voidLegal.some((m) => m.type === "reveal_trump"),
    "Void seat may call reveal_trump while trump is closed"
  );
  const afterReveal = threeOhFourPlugin.applyMove(voidState, {
    type: "reveal_trump",
    seat: 1,
  });
  assert(
    afterReveal.trumpRevealed && afterReveal.activeSeat === 1,
    "reveal_trump flips trump open and keeps activeSeat on the revealing player"
  );

  console.log("PASS [3/5]: Closed trump reveal, trick scoring, and follow-suit legality verified.");
}

function testContractWinAndFailScoring() {
  const base = threeOhFourPlugin.initMatch("304-score-seed");

  // Case 1: Contract team 0 bids 180 and scores 194 -> wins +1 stone
  const madeState: ThreeOhFourState = {
    ...base,
    phase: "round_end",
    contract: 180,
    contractSeat: 0,
    contractTeam: 0,
    tricksPlayed: 8,
    roundPoints: [194, 110],
    teamStones: [2, 1],
  };
  const { nextState: afterMade, result: madeRes } =
    threeOhFourPlugin.scoreRound(madeState);
  assert(
    madeRes.winnerTeam === 0 && afterMade.teamStones[0] === 3 && afterMade.teamStones[1] === 1,
    "Made contract awards +1 stone to contract team"
  );

  // Case 2: Contract team 0 bids 200 and scores 170 -> defenders (Team 1) win +2 stones
  const failState: ThreeOhFourState = {
    ...base,
    phase: "round_end",
    contract: 200,
    contractSeat: 0,
    contractTeam: 0,
    tricksPlayed: 8,
    roundPoints: [170, 134],
    teamStones: [2, 1],
  };
  const { nextState: afterFail, result: failRes } =
    threeOhFourPlugin.scoreRound(failState);
  assert(
    failRes.winnerTeam === 1 && afterFail.teamStones[0] === 2 && afterFail.teamStones[1] === 3,
    "Failed contract awards +2 stones to defending team"
  );

  console.log("PASS [4/5]: Contract made (+1) and contract failed (defenders +2) scoring verified.");
}

function simulateFull304Match(seed: string) {
  let state = threeOhFourPlugin.initMatch(seed);
  let guard = 0;

  while (state.phase !== "match_end" && guard < 4000) {
    guard += 1;
    if (threeOhFourPlugin.isRoundOver(state)) {
      const roundSum = state.roundPoints[0] + state.roundPoints[1];
      assert(
        roundSum === 304,
        `Every completed 304 round must sum to 304 points (got ${roundSum})`
      );
      const scored = threeOhFourPlugin.scoreRound(state);
      state = scored.nextState;
      continue;
    }
    const move = threeOhFourPlugin.getBotMove(state, state.activeSeat);
    state = threeOhFourPlugin.applyMove(state, move);
  }

  assert(state.phase === "match_end", "Full 304 bot-vs-bot match must reach match_end");
  assert(state.winnerTeam !== null, "Winner team must be set");
  assert(
    state.teamStones[state.winnerTeam] >= THREE_OH_FOUR_TARGET_STONES,
    "Winner team must reach target stones"
  );
  return state;
}

function testFullBotMatchAndDeterminism() {
  const run1 = simulateFull304Match("304-full-sim-2026");
  const run2 = simulateFull304Match("304-full-sim-2026");

  assert(
    run1.winnerTeam === run2.winnerTeam &&
      run1.teamStones[0] === run2.teamStones[0] &&
      run1.teamStones[1] === run2.teamStones[1] &&
      run1.roundNumber === run2.roundNumber,
    "Replaying full 304 match with same seed must yield identical outcome"
  );

  console.log(
    `PASS [5/5]: Full 304 bot-vs-bot match completed cleanly in ${run1.roundNumber} rounds (Team 0: ${run1.teamStones[0]} vs Team 1: ${run1.teamStones[1]}, Winner: Team ${run1.winnerTeam}, every round summed to 304 pts).`
  );
}

testTotalDeckPoints();
testBiddingAndAllPassRedeal();
testClosedTrumpRevealAndFollowSuit();
testContractWinAndFailScoring();
testFullBotMatchAndDeterminism();

console.log("\nALL 5 THREE-OH-FOUR (304) ENGINE VERIFICATION TESTS PASSED!");
