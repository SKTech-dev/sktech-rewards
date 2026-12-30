import {
  SEETU_ACE_OF_SPADES_ID,
  SEETU_TOTAL_CARDS,
  seetuAttiPlugin,
  type SeetuState,
} from "../src/lib/card-engine/games/seetu-atti";
import type { Card } from "../src/lib/card-engine/types";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function assertCardConservation(state: SeetuState, label: string) {
  const inHands =
    state.hands[0].length +
    state.hands[1].length +
    state.hands[2].length +
    state.hands[3].length;
  const total = inHands + state.currentTrick.length + state.discardedCount;
  assert(
    total === SEETU_TOTAL_CARDS,
    `[${label}] Card conservation violated: hands(${inHands}) + trick(${state.currentTrick.length}) + discarded(${state.discardedCount}) = ${total} !== 52`
  );
}

const mk = (rank: Card["rank"], suit: Card["suit"]): Card => ({
  id: `${rank}_${suit}`,
  rank,
  suit,
});

function testDealAndAceOfSpadesLead() {
  const state = seetuAttiPlugin.initMatch("seetu-deal-seed");
  assert(
    state.hands.every((h) => h.length === 13),
    "Every player must be dealt exactly 13 cards"
  );
  assertCardConservation(state, "initial deal");

  const legal = seetuAttiPlugin.getLegalMoves(state, state.activeSeat);
  assert(
    legal.length === 1 && legal[0].cardId === SEETU_ACE_OF_SPADES_ID,
    "Opening lead must strictly be Ace of Spades (A_spades)"
  );

  // Playing a different card on move 1 must throw
  const otherCard = state.hands[state.activeSeat].find(
    (c) => c.id !== SEETU_ACE_OF_SPADES_ID
  )!;
  let threw = false;
  try {
    seetuAttiPlugin.applyMove(state, {
      type: "play_card",
      seat: state.activeSeat,
      cardId: otherCard.id,
    });
  } catch {
    threw = true;
  }
  assert(threw, "Non-Ace-of-Spades opening lead must throw");
  console.log("PASS [1/5]: 52-card deal (13 each) and strict ♠A opening lead verified.");
}

function testFollowSuitAndNoCutDiscard() {
  const base = seetuAttiPlugin.initMatch("seetu-nocut-seed");
  const custom: SeetuState = {
    ...base,
    isFirstMove: false,
    activeSeat: 0,
    roundParticipants: [0, 1, 2, 3],
    currentTrick: [],
    discardedCount: 44,
    hands: [
      [mk("5", "hearts"), mk("2", "clubs")],
      [mk("K", "hearts"), mk("3", "diamonds")],
      [mk("9", "hearts"), mk("4", "spades")],
      [mk("Q", "hearts"), mk("6", "clubs")],
    ],
  };
  assertCardConservation(custom, "no-cut setup");

  let s = seetuAttiPlugin.applyMove(custom, {
    type: "play_card",
    seat: 0,
    cardId: "5_hearts",
  });

  // Seat 1 has K_hearts -> must NOT be allowed to play 3_diamonds
  const s1Legal = seetuAttiPlugin.getLegalMoves(s, 1);
  assert(
    s1Legal.length === 1 && s1Legal[0].cardId === "K_hearts",
    "Follow suit must restrict Seat 1 to K_hearts"
  );

  s = seetuAttiPlugin.applyMove(s, { type: "play_card", seat: 1, cardId: "K_hearts" });
  s = seetuAttiPlugin.applyMove(s, { type: "play_card", seat: 2, cardId: "9_hearts" });
  s = seetuAttiPlugin.applyMove(s, { type: "play_card", seat: 3, cardId: "Q_hearts" });

  assert(s.discardedCount === 48, "No-cut round discards all 4 cards permanently");
  assert(s.activeSeat === 1, "Highest lead-suit player (Seat 1 with K_hearts) leads next");
  assert(s.lastEvent?.type === "no_cut", "Event recorded as no_cut");
  assertCardConservation(s, "after no-cut discard");
  console.log("PASS [2/5]: Legal follow-suit and No-Cut permanent discard verified.");
}

function testCutPunishmentAndLastCardTrap() {
  const base = seetuAttiPlugin.initMatch("seetu-cut-seed");
  // Seat 1 has ONLY A_hearts (last card!), Seat 2 is void in hearts and CUTS with K_spades!
  const custom: SeetuState = {
    ...base,
    isFirstMove: false,
    activeSeat: 0,
    roundParticipants: [0, 1, 2, 3],
    currentTrick: [],
    discardedCount: 45,
    hands: [
      [mk("7", "hearts"), mk("2", "clubs")],
      [mk("A", "hearts")], // Last card!
      [mk("K", "spades"), mk("4", "clubs")], // Void in hearts!
      [mk("8", "hearts"), mk("5", "diamonds")],
    ],
  };
  assertCardConservation(custom, "cut setup");

  let s = seetuAttiPlugin.applyMove(custom, {
    type: "play_card",
    seat: 0,
    cardId: "7_hearts",
  });
  s = seetuAttiPlugin.applyMove(s, {
    type: "play_card",
    seat: 1,
    cardId: "A_hearts",
  });
  // Seat 2 CUTS with K_spades -> immediately stops round before Seat 3 acts!
  s = seetuAttiPlugin.applyMove(s, {
    type: "play_card",
    seat: 2,
    cardId: "K_spades",
  });

  assert(s.lastEvent?.type === "cut", "CUT event recorded");
  assert(
    s.lastEvent.winnerOrPunishedSeat === 1 && s.lastEvent.pickedUpCount === 3,
    "Seat 1 (highest lead-suit A_hearts) punished with all 3 center cards"
  );
  assert(
    s.hands[1].length === 3 && !s.finishedOrder.includes(1),
    "Seat 1 played last card but got punished -> must stay in with 3 cards, NOT Safe"
  );
  assert(s.activeSeat === 1, "Punished player (Seat 1) leads next round");
  assert(s.hands[3].length === 2, "Seat 3 never acted and keeps its 2 cards");
  assertCardConservation(s, "after cut punishment");
  console.log("PASS [3/5]: CUT punishment pile transfer & last-card trap verified.");
}

function testSafePlayerSkipping() {
  const base = seetuAttiPlugin.initMatch("seetu-safe-seed");
  // Seat 1 is already Safe (0 cards); active participants are [0, 2, 3]
  const custom: SeetuState = {
    ...base,
    isFirstMove: false,
    activeSeat: 0,
    roundParticipants: [0, 2, 3],
    finishedOrder: [1],
    currentTrick: [],
    discardedCount: 46,
    hands: [
      [mk("6", "clubs"), mk("9", "diamonds")],
      [], // Safe!
      [mk("10", "clubs"), mk("3", "spades")],
      [mk("4", "clubs"), mk("2", "hearts")],
    ],
  };
  assertCardConservation(custom, "safe skip setup");

  let s = seetuAttiPlugin.applyMove(custom, {
    type: "play_card",
    seat: 0,
    cardId: "6_clubs",
  });
  assert(s.activeSeat === 2, "Turn must skip Safe Seat 1 and go directly to Seat 2");

  s = seetuAttiPlugin.applyMove(s, { type: "play_card", seat: 2, cardId: "10_clubs" });
  s = seetuAttiPlugin.applyMove(s, { type: "play_card", seat: 3, cardId: "4_clubs" });

  assert(s.discardedCount === 49, "3-player no-cut round discards 3 cards");
  assert(s.activeSeat === 2, "Seat 2 (10_clubs) leads next");
  assertCardConservation(s, "after safe skip round");
  console.log("PASS [4/5]: Safe player skipping verified.");
}

function simulateFullSeetuMatch(seed: string) {
  let state = seetuAttiPlugin.initMatch(seed);
  let steps = 0;

  while (state.phase !== "match_end" && steps < 3000) {
    steps += 1;
    assertCardConservation(state, `step ${steps}`);
    const move = seetuAttiPlugin.getBotMove(state, state.activeSeat);
    state = seetuAttiPlugin.applyMove(state, move);
  }

  assert(state.phase === "match_end", "Full Seetu Atti bot match must reach match_end");
  assertCardConservation(state, "final state");
  assert(
    state.finishedOrder.length >= 3,
    `Expected at least 3 Safe players at match end, got ${state.finishedOrder.length}`
  );
  return { state, steps };
}

function testFullBotMatchAndDeterminism() {
  const r1 = simulateFullSeetuMatch("seetu-full-sim-2026");
  const r2 = simulateFullSeetuMatch("seetu-full-sim-2026");

  assert(
    r1.state.loserSeat === r2.state.loserSeat &&
      r1.state.finishedOrder.join(",") === r2.state.finishedOrder.join(",") &&
      r1.state.roundNumber === r2.state.roundNumber,
    "Replaying full Seetu Atti match with same seed must produce identical outcome"
  );

  console.log(
    `PASS [5/5]: Full Seetu Atti bot-vs-bot match completed in ${r1.state.roundNumber} rounds (${r1.steps} moves; Safe: [${r1.state.finishedOrder.join(", ")}], Loser/Booruwa: Seat ${r1.state.loserSeat}; 52-card invariant held on every move).`
  );
}

testDealAndAceOfSpadesLead();
testFollowSuitAndNoCutDiscard();
testCutPunishmentAndLastCardTrap();
testSafePlayerSkipping();
testFullBotMatchAndDeterminism();

console.log("\nALL 5 SEETU ATTI ENGINE VERIFICATION TESTS PASSED!");
