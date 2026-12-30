import { createDeck32, shuffleDeck, sortHand } from "../../deck";
import {
  type Card,
  getNextSeat,
  getTeamForSeat,
  type OmiRank,
  type PlayedCard,
  type Rank,
  type RoundScoreResult,
  type Seat,
  type Suit,
  type Team,
} from "../../types";
import {
  THREE_OH_FOUR_POINTS,
  THREE_OH_FOUR_RANK_ORDER,
  THREE_OH_FOUR_TARGET_STONES,
  THREE_OH_FOUR_TRICKS_PER_ROUND,
  type ThreeOhFourMove,
  type ThreeOhFourState,
  VALID_304_BIDS,
} from "./types";

export function get304CardPoints(rank: Rank): number {
  return THREE_OH_FOUR_POINTS[rank as OmiRank] ?? 0;
}

export function get304RankStrength(rank: Rank): number {
  const idx = THREE_OH_FOUR_RANK_ORDER.indexOf(rank as OmiRank);
  return idx === -1 ? 0 : idx;
}

export function getTotalDeckPoints304(): number {
  return createDeck32().reduce(
    (sum, card) => sum + get304CardPoints(card.rank),
    0
  );
}

export function evaluate304TrickWinner(
  trick: readonly PlayedCard[],
  trumpSuit: Suit | null,
  trumpRevealed: boolean
): {
  winnerSeat: Seat;
  winningCard: Card;
  pointsWon: number;
  wasTrumpCut: boolean;
} {
  if (trick.length === 0) {
    throw new Error("Cannot evaluate an empty 304 trick.");
  }

  const leadSuit = trick[0].card.suit;
  const activeTrump = trumpRevealed ? trumpSuit : null;

  let winning = trick[0];
  let wasTrumpCut = false;
  let pointsWon = get304CardPoints(trick[0].card.rank);

  for (let i = 1; i < trick.length; i += 1) {
    const challenger = trick[i];
    pointsWon += get304CardPoints(challenger.card.rank);

    const winningIsTrump =
      activeTrump !== null && winning.card.suit === activeTrump;
    const challengerIsTrump =
      activeTrump !== null && challenger.card.suit === activeTrump;

    if (challengerIsTrump && !winningIsTrump) {
      winning = challenger;
      if (leadSuit !== activeTrump) {
        wasTrumpCut = true;
      }
    } else if (challengerIsTrump && winningIsTrump) {
      if (
        get304RankStrength(challenger.card.rank) >
        get304RankStrength(winning.card.rank)
      ) {
        winning = challenger;
      }
    } else if (
      !winningIsTrump &&
      challenger.card.suit === leadSuit &&
      get304RankStrength(challenger.card.rank) >
        get304RankStrength(winning.card.rank)
    ) {
      winning = challenger;
    }
  }

  return {
    winnerSeat: winning.seat,
    winningCard: winning.card,
    pointsWon,
    wasTrumpCut,
  };
}

export function deal304Round(params: {
  seed: string;
  roundNumber: number;
  redealCount: number;
  dealer: Seat;
  teamStones: [number, number];
  lastRoundResult: RoundScoreResult | null;
}): ThreeOhFourState {
  const roundSeed = `${params.seed}:round:${params.roundNumber}:redeal:${params.redealCount}`;
  const shuffled = shuffleDeck(createDeck32(), roundSeed);
  const firstBidder = getNextSeat(params.dealer);

  // Phase 1: Deal 4 cards each starting from dealer's right
  const hands: [Card[], Card[], Card[], Card[]] = [[], [], [], []];
  let cursor = 0;
  for (let offset = 0; offset < 4; offset += 1) {
    const seat = ((firstBidder + offset) % 4) as Seat;
    hands[seat] = sortHand(
      shuffled.slice(cursor, cursor + 4),
      null,
      THREE_OH_FOUR_RANK_ORDER
    );
    cursor += 4;
  }

  return {
    gameId: "304",
    seed: params.seed,
    phase: "bidding",
    roundNumber: params.roundNumber,
    redealCount: params.redealCount,
    dealer: params.dealer,
    activeSeat: firstBidder,
    highestBid: 0,
    highestBidder: null,
    passedSeats: [false, false, false, false],
    contract: 0,
    contractSeat: null,
    contractTeam: null,
    closedTrumpCard: null,
    trumpSuit: null,
    trumpRevealed: false,
    trumpRevealedBy: null,
    hands,
    remainingDeck: shuffled.slice(cursor),
    currentTrick: [],
    lastTrick: null,
    tricksPlayed: 0,
    roundPoints: [0, 0],
    teamStones: [params.teamStones[0], params.teamStones[1]],
    winnerTeam: null,
    lastRoundResult: params.lastRoundResult,
  };
}

export function init304Match(seed: string): ThreeOhFourState {
  // Start with dealer = 3 so Seat 0 (You) bids first on Round 1
  return deal304Round({
    seed,
    roundNumber: 1,
    redealCount: 0,
    dealer: 3,
    teamStones: [0, 0],
    lastRoundResult: null,
  });
}

function getNextActiveBidder(
  fromSeat: Seat,
  passedSeats: readonly [boolean, boolean, boolean, boolean]
): Seat | null {
  let curr = getNextSeat(fromSeat);
  for (let i = 0; i < 4; i += 1) {
    if (!passedSeats[curr]) return curr;
    curr = getNextSeat(curr);
  }
  return null;
}

export function get304LegalMoves(
  state: ThreeOhFourState,
  seat: Seat
): ThreeOhFourMove[] {
  if (state.activeSeat !== seat) return [];

  if (state.phase === "bidding") {
    if (state.passedSeats[seat]) return [];
    const moves: ThreeOhFourMove[] = [{ type: "pass", seat }];
    for (const amount of VALID_304_BIDS) {
      if (amount > state.highestBid) {
        moves.push({ type: "bid", seat, amount });
      }
    }
    return moves;
  }

  if (state.phase === "closed_trump") {
    if (seat !== state.contractSeat) return [];
    return state.hands[seat].map((card) => ({
      type: "select_closed_trump",
      seat,
      cardId: card.id,
    }));
  }

  if (state.phase === "playing") {
    const hand = state.hands[seat];
    if (hand.length === 0) return [];

    const isClosedHolder =
      !state.trumpRevealed &&
      state.closedTrumpCard !== null &&
      seat === state.contractSeat;
    const closedId = state.closedTrumpCard?.id ?? null;

    // Leading a trick
    if (state.currentTrick.length === 0) {
      const unlocked = isClosedHolder
        ? hand.filter((c) => c.id !== closedId)
        : hand;
      const playable = unlocked.length > 0 ? unlocked : hand;
      return playable.map((card) => ({
        type: "play_card",
        seat,
        cardId: card.id,
      }));
    }

    // Following in a trick
    const leadSuit = state.currentTrick[0].card.suit;
    const matchingSuit = hand.filter((c) => c.suit === leadSuit);

    if (matchingSuit.length > 0) {
      // If contractSeat holds other cards of lead suit, keep closedTrumpCard hidden
      const unlockedMatching = isClosedHolder
        ? matchingSuit.filter((c) => c.id !== closedId)
        : matchingSuit;
      const playable =
        unlockedMatching.length > 0 ? unlockedMatching : matchingSuit;
      return playable.map((card) => ({
        type: "play_card",
        seat,
        cardId: card.id,
      }));
    }

    // Void in lead suit
    const moves: ThreeOhFourMove[] = [];

    // Option to Open Trump if still closed
    if (!state.trumpRevealed) {
      moves.push({ type: "reveal_trump", seat });
    }

    const unlocked = isClosedHolder
      ? hand.filter((c) => c.id !== closedId)
      : hand;
    const playable = unlocked.length > 0 ? unlocked : hand;

    for (const card of playable) {
      moves.push({
        type: "play_card",
        seat,
        cardId: card.id,
      });
    }

    return moves;
  }

  return [];
}

export function apply304Move(
  state: ThreeOhFourState,
  move: ThreeOhFourMove
): ThreeOhFourState {
  const legal = get304LegalMoves(state, move.seat);
  const isLegal = legal.some((m) => {
    if (m.type !== move.type || m.seat !== move.seat) return false;
    if (m.type === "bid" && move.type === "bid") return m.amount === move.amount;
    if (m.type === "select_closed_trump" && move.type === "select_closed_trump") {
      return m.cardId === move.cardId;
    }
    if (m.type === "play_card" && move.type === "play_card") {
      return m.cardId === move.cardId;
    }
    return true;
  });

  if (!isLegal) {
    throw new Error(`Illegal 304 move (${move.type}) attempted by seat ${move.seat}.`);
  }

  // 1. Bidding: Pass
  if (move.type === "pass") {
    const nextPassed: [boolean, boolean, boolean, boolean] = [
      ...state.passedSeats,
    ];
    nextPassed[move.seat] = true;

    const activeCount = nextPassed.filter((p) => !p).length;

    // All 4 passed with no bid -> deterministic re-deal!
    if (activeCount === 0 && state.highestBidder === null) {
      return deal304Round({
        seed: state.seed,
        roundNumber: state.roundNumber,
        redealCount: state.redealCount + 1,
        dealer: getNextSeat(state.dealer),
        teamStones: state.teamStones,
        lastRoundResult: state.lastRoundResult,
      });
    }

    // One active bidder left who holds the highest bid -> auction ends
    if (activeCount === 1 && state.highestBidder !== null && !nextPassed[state.highestBidder]) {
      return {
        ...state,
        phase: "closed_trump",
        passedSeats: nextPassed,
        contract: state.highestBid,
        contractSeat: state.highestBidder,
        contractTeam: getTeamForSeat(state.highestBidder),
        activeSeat: state.highestBidder,
      };
    }

    const nextSeat = getNextActiveBidder(move.seat, nextPassed);
    if (nextSeat === null && state.highestBidder !== null) {
      return {
        ...state,
        phase: "closed_trump",
        passedSeats: nextPassed,
        contract: state.highestBid,
        contractSeat: state.highestBidder,
        contractTeam: getTeamForSeat(state.highestBidder),
        activeSeat: state.highestBidder,
      };
    }

    return {
      ...state,
      passedSeats: nextPassed,
      activeSeat: nextSeat ?? state.activeSeat,
    };
  }

  // 2. Bidding: Bid
  if (move.type === "bid") {
    const nextPassed: [boolean, boolean, boolean, boolean] = [
      ...state.passedSeats,
    ];
    const activeCount = nextPassed.filter((p) => !p).length;

    // Max bid (304) or last remaining bidder ends auction immediately
    if (move.amount === 304 || activeCount <= 1) {
      return {
        ...state,
        phase: "closed_trump",
        highestBid: move.amount,
        highestBidder: move.seat,
        contract: move.amount,
        contractSeat: move.seat,
        contractTeam: getTeamForSeat(move.seat),
        activeSeat: move.seat,
      };
    }

    const nextSeat = getNextActiveBidder(move.seat, nextPassed);
    return {
      ...state,
      highestBid: move.amount,
      highestBidder: move.seat,
      activeSeat: nextSeat ?? move.seat,
    };
  }

  // 3. Closed Trump Selection -> Deal Phase 2 (remaining 4 cards each)
  if (move.type === "select_closed_trump") {
    const chosenCard = state.hands[move.seat].find((c) => c.id === move.cardId);
    if (!chosenCard) {
      throw new Error("Closed trump card not found in bidder hand.");
    }

    const nextHands: [Card[], Card[], Card[], Card[]] = [
      [...state.hands[0]],
      [...state.hands[1]],
      [...state.hands[2]],
      [...state.hands[3]],
    ];

    const firstDealSeat = getNextSeat(state.dealer);
    let cursor = 0;
    for (let offset = 0; offset < 4; offset += 1) {
      const seat = ((firstDealSeat + offset) % 4) as Seat;
      const extra = state.remainingDeck.slice(cursor, cursor + 4);
      cursor += 4;
      nextHands[seat] = sortHand(
        [...nextHands[seat], ...extra],
        null,
        THREE_OH_FOUR_RANK_ORDER
      );
    }

    return {
      ...state,
      phase: "playing",
      closedTrumpCard: chosenCard,
      trumpSuit: chosenCard.suit,
      trumpRevealed: false,
      trumpRevealedBy: null,
      hands: nextHands,
      remainingDeck: [],
      activeSeat: firstDealSeat,
    };
  }

  // 4. Open / Reveal Closed Trump (when void in lead suit)
  if (move.type === "reveal_trump") {
    const sortedHands: [Card[], Card[], Card[], Card[]] = [
      sortHand(state.hands[0], state.trumpSuit, THREE_OH_FOUR_RANK_ORDER),
      sortHand(state.hands[1], state.trumpSuit, THREE_OH_FOUR_RANK_ORDER),
      sortHand(state.hands[2], state.trumpSuit, THREE_OH_FOUR_RANK_ORDER),
      sortHand(state.hands[3], state.trumpSuit, THREE_OH_FOUR_RANK_ORDER),
    ];

    return {
      ...state,
      trumpRevealed: true,
      trumpRevealedBy: move.seat,
      hands: sortedHands,
      // Same seat now plays their card
      activeSeat: move.seat,
    };
  }

  // 5. Play Card
  const seatHand = state.hands[move.seat];
  const playedCard = seatHand.find((c) => c.id === move.cardId);
  if (!playedCard) {
    throw new Error("Card not found in seat hand.");
  }

  const revealedNow =
    state.trumpRevealed ||
    (state.closedTrumpCard !== null &&
      playedCard.id === state.closedTrumpCard.id);

  const nextHands: [Card[], Card[], Card[], Card[]] = [
    [...state.hands[0]],
    [...state.hands[1]],
    [...state.hands[2]],
    [...state.hands[3]],
  ];
  nextHands[move.seat] = seatHand.filter((c) => c.id !== move.cardId);

  const nextTrick: PlayedCard[] = [
    ...state.currentTrick,
    { seat: move.seat, card: playedCard },
  ];

  if (nextTrick.length < 4) {
    return {
      ...state,
      trumpRevealed: revealedNow,
      hands: nextHands,
      currentTrick: nextTrick,
      activeSeat: getNextSeat(move.seat),
    };
  }

  // Complete 4-card trick
  const { winnerSeat, pointsWon, wasTrumpCut } = evaluate304TrickWinner(
    nextTrick,
    state.trumpSuit,
    revealedNow
  );
  const winnerTeam = getTeamForSeat(winnerSeat);

  const nextRoundPoints: [number, number] = [
    state.roundPoints[0] + (winnerTeam === 0 ? pointsWon : 0),
    state.roundPoints[1] + (winnerTeam === 1 ? pointsWon : 0),
  ];
  const nextTricksPlayed = state.tricksPlayed + 1;
  const roundFinished = nextTricksPlayed >= THREE_OH_FOUR_TRICKS_PER_ROUND;

  return {
    ...state,
    phase: roundFinished ? "round_end" : "playing",
    trumpRevealed: revealedNow,
    hands: nextHands,
    currentTrick: [],
    lastTrick: {
      cards: nextTrick,
      winnerSeat,
      winnerTeam,
      pointsWon,
      wasTrumpCut,
    },
    tricksPlayed: nextTricksPlayed,
    roundPoints: nextRoundPoints,
    activeSeat: winnerSeat,
  };
}

export function is304RoundOver(state: ThreeOhFourState): boolean {
  return (
    state.phase === "round_end" ||
    state.tricksPlayed >= THREE_OH_FOUR_TRICKS_PER_ROUND
  );
}

export function score304Round(state: ThreeOhFourState): {
  nextState: ThreeOhFourState;
  result: RoundScoreResult;
} {
  const contractTeam: Team = state.contractTeam ?? 0;
  const defendingTeam: Team = contractTeam === 0 ? 1 : 0;
  const contractPoints = state.roundPoints[contractTeam];
  const contractMade = contractPoints >= state.contract;

  const winnerTeam: Team = contractMade ? contractTeam : defendingTeam;

  let stonesAwarded = 1;
  if (contractMade) {
    if (state.contract === 304) stonesAwarded = 3;
    else if (state.contract >= 250) stonesAwarded = 2;
    else stonesAwarded = 1;
  } else {
    // Defending team breaks the contract -> +2 stones
    stonesAwarded = 2;
  }

  const nextStones: [number, number] = [
    state.teamStones[0] + (winnerTeam === 0 ? stonesAwarded : 0),
    state.teamStones[1] + (winnerTeam === 1 ? stonesAwarded : 0),
  ];

  const contractTeamEn = contractTeam === 0 ? "Your Team" : "Opponents";
  const contractTeamSi = contractTeam === 0 ? "ඔබේ කණ්ඩායම" : "ප්‍රතිවාදීන්";

  const result: RoundScoreResult = {
    winnerTeam,
    pointsAwarded: stonesAwarded,
    carryOverAfter: 0,
    isTie: false,
    summaryEn: contractMade
      ? `${contractTeamEn} made ${state.contract} (${contractPoints} pts) → +${stonesAwarded} stone${stonesAwarded === 1 ? "" : "s"}.`
      : `${contractTeamEn} fell short of ${state.contract} (${contractPoints} pts) → Defenders +${stonesAwarded} stones.`,
    summarySi: contractMade
      ? `${contractTeamSi} ලංසුව ${state.contract} සම්පූර්ණ කළා (ලකුණු ${contractPoints}) → +${stonesAwarded}.`
      : `${contractTeamSi} ලංසුව ${state.contract} අසාර්ථකයි (ලකුණු ${contractPoints}) → ප්‍රතිවාදීන්ට +${stonesAwarded}.`,
  };

  if (nextStones[winnerTeam] >= THREE_OH_FOUR_TARGET_STONES) {
    return {
      nextState: {
        ...state,
        phase: "match_end",
        teamStones: nextStones,
        winnerTeam,
        lastRoundResult: result,
      },
      result,
    };
  }

  const nextState = deal304Round({
    seed: state.seed,
    roundNumber: state.roundNumber + 1,
    redealCount: 0,
    dealer: getNextSeat(state.dealer),
    teamStones: nextStones,
    lastRoundResult: result,
  });

  return { nextState, result };
}
