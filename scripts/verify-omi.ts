import { createDeck32, shuffleDeck } from "../src/lib/card-engine/deck";
import {
  evaluateOmiTrickWinner,
  OMI_TARGET_TOKENS,
  omiPlugin,
  type OmiState,
} from "../src/lib/card-engine/games/omi";
import type { Card, PlayedCard } from "../src/lib/card-engine/types";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function testSeededShuffleDeterminism() {
  const deck = createDeck32();
  assert(deck.length === 32, "32-card Omi deck must have exactly 32 cards");

  const a = shuffleDeck(deck, "sktech-comp-seed-42");
  const b = shuffleDeck(deck, "sktech-comp-seed-42");
  const c = shuffleDeck(deck, "sktech-comp-seed-99");

  assert(
    a.map((x) => x.id).join(",") === b.map((x) => x.id).join(","),
    "Same seed must produce identical deck order"
  );
  assert(
    a.map((x) => x.id).join(",") !== c.map((x) => x.id).join(","),
    "Different seeds must produce different deck orders"
  );
  assert(
    new Set(a.map((x) => x.id)).size === 32,
    "Shuffled deck must preserve all 32 unique cards"
  );
  console.log("PASS [1/6]: Deterministic seeded shuffle (Mulberry32) verified.");
}

function testLegalFollowSuitEnforcement() {
  let state = omiPlugin.initMatch("follow-suit-seed");
  assert(state.phase === "trump_select", "Match starts in trump_select");
  assert(
    state.hands.every((h) => h.length === 4),
    "Phase 1 deals 4 cards per seat"
  );

  state = omiPlugin.applyMove(state, {
    type: "select_trump",
    seat: state.trumpSelector,
    suit: "spades",
  });
  assert(state.phase === "playing", "Phase 2 enters playing");
  assert(
    state.hands.every((h) => h.length === 8),
    "Phase 2 deals remaining 4 cards (8 total per seat)"
  );

  // Seat 0 leads a card
  const leadMove = omiPlugin.getLegalMoves(state, 0)[0];
  assert(leadMove.type === "play_card", "Lead move is play_card");
  const leadCard = state.hands[0].find((c) => c.id === leadMove.cardId)!;
  state = omiPlugin.applyMove(state, leadMove);

  // Seat 1 must follow suit if held
  const seat1Hand = state.hands[1];
  const seat1SameSuit = seat1Hand.filter((c) => c.suit === leadCard.suit);
  const seat1Legal = omiPlugin.getLegalMoves(state, 1);

  if (seat1SameSuit.length > 0) {
    assert(
      seat1Legal.length === seat1SameSuit.length,
      "Seat 1 must only be allowed cards matching lead suit"
    );
    const illegalCard = seat1Hand.find((c) => c.suit !== leadCard.suit);
    if (illegalCard) {
      let threw = false;
      try {
        omiPlugin.applyMove(state, {
          type: "play_card",
          seat: 1,
          cardId: illegalCard.id,
        });
      } catch {
        threw = true;
      }
      assert(threw, "Playing off-suit when holding lead suit must throw");
    }
  } else {
    assert(
      seat1Legal.length === seat1Hand.length,
      "Void seat may play any card in hand"
    );
  }
  console.log("PASS [2/6]: Phase 1/2 deal & legal follow-suit enforcement verified.");
}

function testTrumpResolution() {
  const c = (rank: Card["rank"], suit: Card["suit"]): Card => ({
    id: `${rank}_${suit}`,
    rank,
    suit,
  });

  // 1. Lead Hearts A, cut by Spades 7 (trump = spades) -> Spades 7 wins
  const trick1: PlayedCard[] = [
    { seat: 0, card: c("A", "hearts") },
    { seat: 1, card: c("K", "hearts") },
    { seat: 2, card: c("7", "spades") },
    { seat: 3, card: c("Q", "diamonds") },
  ];
  const eval1 = evaluateOmiTrickWinner(trick1, "spades");
  assert(eval1.winnerSeat === 2 && eval1.wasTrumpCut, "Trump 7 beats Ace of lead suit");

  // 2. Over-trump: Spades 9 beats Spades 7
  const trick2: PlayedCard[] = [
    { seat: 0, card: c("A", "hearts") },
    { seat: 1, card: c("7", "spades") },
    { seat: 2, card: c("9", "spades") },
    { seat: 3, card: c("K", "hearts") },
  ];
  const eval2 = evaluateOmiTrickWinner(trick2, "spades");
  assert(eval2.winnerSeat === 2, "Higher trump beats lower trump");

  // 3. No trumps played: highest lead suit wins (off-suit Ace cannot win)
  const trick3: PlayedCard[] = [
    { seat: 0, card: c("9", "clubs") },
    { seat: 1, card: c("A", "diamonds") },
    { seat: 2, card: c("J", "clubs") },
    { seat: 3, card: c("10", "clubs") },
  ];
  const eval3 = evaluateOmiTrickWinner(trick3, "spades");
  assert(eval3.winnerSeat === 2 && !eval3.wasTrumpCut, "Highest lead suit wins when no trumps played");

  console.log("PASS [3/6]: Trump cut, over-trump, and lead-suit resolution verified.");
}

function testFourFourTieCarryOver() {
  const baseState = omiPlugin.initMatch("tie-test-seed");
  const tiedRoundState: OmiState = {
    ...baseState,
    phase: "round_end",
    trumpSuit: "hearts",
    tricksPlayed: 8,
    tricksWon: [4, 4],
    teamTokens: [2, 3],
    carryOverTokens: 0,
  };

  const { nextState: afterTie, result: tieResult } =
    omiPlugin.scoreRound(tiedRoundState);
  assert(tieResult.isTie && tieResult.winnerTeam === null, "4-4 must be a tie");
  assert(afterTie.carryOverTokens === 1, "4-4 tie must add +1 carry-over token");
  assert(
    afterTie.teamTokens[0] === 2 && afterTie.teamTokens[1] === 3,
    "4-4 tie must not award immediate tokens"
  );

  // Next round won 5-3 by trump team (base 1 + 1 carry-over = 2 tokens)
  const nextFinished: OmiState = {
    ...afterTie,
    phase: "round_end",
    trumpSuit: "clubs",
    tricksPlayed: 8,
    tricksWon: afterTie.trumpTeam === 0 ? [5, 3] : [3, 5],
  };

  const { nextState: afterWin, result: winResult } =
    omiPlugin.scoreRound(nextFinished);
  assert(!winResult.isTie, "5-3 round is not a tie");
  assert(winResult.pointsAwarded === 2, "Trump team win + 1 carry-over = 2 tokens");
  assert(afterWin.carryOverTokens === 0, "Carry-over resets to 0 after non-tied round");

  console.log("PASS [4/6]: 4–4 tie carry-over token rule verified.");
}

function testBotAvoidsTrumpingPartner() {
  const c = (rank: Card["rank"], suit: Card["suit"]): Card => ({
    id: `${rank}_${suit}`,
    rank,
    suit,
  });

  const base = omiPlugin.initMatch("bot-partner-seed");
  const customState: OmiState = {
    ...base,
    phase: "playing",
    trumpSuit: "spades",
    activeSeat: 2, // Partner of Seat 0
    currentTrick: [
      { seat: 0, card: c("A", "hearts") }, // Partner (Seat 0) is winning with Ace of Hearts!
      { seat: 1, card: c("8", "hearts") },
    ],
    hands: [
      [],
      [],
      // Seat 2 is void in hearts, holds a trump (7 spades) and a non-trump (7 diamonds)
      [c("7", "spades"), c("7", "diamonds"), c("K", "clubs")],
      [],
    ],
  };

  const move = omiPlugin.getBotMove(customState, 2);
  assert(move.type === "play_card", "Bot plays a card");
  assert(
    move.cardId === "7_diamonds",
    `Bot must NOT trump partner's winning Ace (played ${move.cardId})`
  );
  console.log("PASS [5/6]: Smart Bot avoids trumping partner's winning card.");
}

function simulateFullMatch(seed: string) {
  let state = omiPlugin.initMatch(seed);
  let guard = 0;

  while (state.phase !== "match_end" && guard < 2000) {
    guard += 1;
    if (omiPlugin.isRoundOver(state)) {
      const scored = omiPlugin.scoreRound(state);
      state = scored.nextState;
      continue;
    }
    const move = omiPlugin.getBotMove(state, state.activeSeat);
    state = omiPlugin.applyMove(state, move);
  }

  assert(state.phase === "match_end", "Full bot-vs-bot match must reach match_end");
  assert(state.winnerTeam !== null, "Winner team must be set");
  assert(
    state.teamTokens[state.winnerTeam] >= OMI_TARGET_TOKENS,
    "Winner team must reach at least 10 tokens"
  );
  return state;
}

function testFullBotMatchAndReplayDeterminism() {
  const run1 = simulateFullMatch("omi-full-sim-2026");
  const run2 = simulateFullMatch("omi-full-sim-2026");

  assert(
    run1.winnerTeam === run2.winnerTeam &&
      run1.teamTokens[0] === run2.teamTokens[0] &&
      run1.teamTokens[1] === run2.teamTokens[1] &&
      run1.roundNumber === run2.roundNumber,
    "Replaying full match with same seed must yield identical outcome"
  );

  console.log(
    `PASS [6/6]: Full bot-vs-bot match completed cleanly in ${run1.roundNumber} rounds (Team 0: ${run1.teamTokens[0]} vs Team 1: ${run1.teamTokens[1]}, Winner: Team ${run1.winnerTeam}).`
  );
}

testSeededShuffleDeterminism();
testLegalFollowSuitEnforcement();
testTrumpResolution();
testFourFourTieCarryOver();
testBotAvoidsTrumpingPartner();
testFullBotMatchAndReplayDeterminism();

console.log("\nALL 6 OMI ENGINE VERIFICATION TESTS PASSED!");
