import {
  createDeck32,
  RANKS_32,
  shuffleDeck,
  sortHand,
  SUITS,
} from "../../deck";
import {
  type Card,
  getNextSeat,
  getTeamForSeat,
  type PlayedCard,
  type Rank,
  type RoundScoreResult,
  type Seat,
  type Suit,
  type Team,
} from "../../types";
import {
  OMI_TARGET_TOKENS,
  OMI_TRICKS_PER_ROUND,
  type OmiMove,
  type OmiState,
} from "./types";

export function getOmiRankStrength(rank: Rank): number {
  const idx = RANKS_32.indexOf(rank as (typeof RANKS_32)[number]);
  return idx === -1 ? 0 : idx;
}

export function evaluateOmiTrickWinner(
  trick: readonly PlayedCard[],
  trumpSuit: Suit | null
): { winnerSeat: Seat; winningCard: Card; wasTrumpCut: boolean } {
  if (trick.length === 0) {
    throw new Error("Cannot evaluate an empty trick.");
  }

  const leadSuit = trick[0].card.suit;
  let winning = trick[0];
  let wasTrumpCut = false;

  for (let i = 1; i < trick.length; i += 1) {
    const challenger = trick[i];
    const winningIsTrump =
      trumpSuit !== null && winning.card.suit === trumpSuit;
    const challengerIsTrump =
      trumpSuit !== null && challenger.card.suit === trumpSuit;

    if (challengerIsTrump && !winningIsTrump) {
      winning = challenger;
      if (leadSuit !== trumpSuit) {
        wasTrumpCut = true;
      }
    } else if (challengerIsTrump && winningIsTrump) {
      if (
        getOmiRankStrength(challenger.card.rank) >
        getOmiRankStrength(winning.card.rank)
      ) {
        winning = challenger;
      }
    } else if (
      !winningIsTrump &&
      challenger.card.suit === leadSuit &&
      getOmiRankStrength(challenger.card.rank) >
        getOmiRankStrength(winning.card.rank)
    ) {
      winning = challenger;
    }
  }

  return {
    winnerSeat: winning.seat,
    winningCard: winning.card,
    wasTrumpCut,
  };
}

export function dealOmiRound(params: {
  seed: string;
  roundNumber: number;
  dealer: Seat;
  teamTokens: [number, number];
  carryOverTokens: number;
  lastRoundResult: RoundScoreResult | null;
}): OmiState {
  const roundSeed = `${params.seed}:round:${params.roundNumber}`;
  const shuffled = shuffleDeck(createDeck32(), roundSeed);
  const trumpSelector = getNextSeat(params.dealer);

  // Phase 1: deal 4 cards to each player starting from dealer's right
  const hands: [Card[], Card[], Card[], Card[]] = [[], [], [], []];
  let cursor = 0;
  for (let offset = 0; offset < 4; offset += 1) {
    const seat = ((trumpSelector + offset) % 4) as Seat;
    hands[seat] = sortHand(shuffled.slice(cursor, cursor + 4), null, RANKS_32);
    cursor += 4;
  }

  return {
    gameId: "omi",
    seed: params.seed,
    phase: "trump_select",
    roundNumber: params.roundNumber,
    dealer: params.dealer,
    trumpSelector,
    trumpTeam: getTeamForSeat(trumpSelector),
    trumpSuit: null,
    activeSeat: trumpSelector,
    hands,
    remainingDeck: shuffled.slice(cursor),
    currentTrick: [],
    lastTrick: null,
    tricksPlayed: 0,
    tricksWon: [0, 0],
    teamTokens: [params.teamTokens[0], params.teamTokens[1]],
    carryOverTokens: params.carryOverTokens,
    winnerTeam: null,
    lastRoundResult: params.lastRoundResult,
  };
}

export function initOmiMatch(seed: string): OmiState {
  // Start with dealer = 3 (Left) so Seat 0 (You) picks Trump on Round 1
  return dealOmiRound({
    seed,
    roundNumber: 1,
    dealer: 3,
    teamTokens: [0, 0],
    carryOverTokens: 0,
    lastRoundResult: null,
  });
}

export function getOmiLegalMoves(state: OmiState, seat: Seat): OmiMove[] {
  if (state.activeSeat !== seat) {
    return [];
  }

  if (state.phase === "trump_select") {
    if (seat !== state.trumpSelector) return [];
    return SUITS.map((suit) => ({
      type: "select_trump",
      seat,
      suit,
    }));
  }

  if (state.phase === "playing") {
    const hand = state.hands[seat];
    if (hand.length === 0) return [];

    if (state.currentTrick.length === 0) {
      return hand.map((card) => ({
        type: "play_card",
        seat,
        cardId: card.id,
      }));
    }

    const leadSuit = state.currentTrick[0].card.suit;
    const matchingSuit = hand.filter((c) => c.suit === leadSuit);
    const playable = matchingSuit.length > 0 ? matchingSuit : hand;

    return playable.map((card) => ({
      type: "play_card",
      seat,
      cardId: card.id,
    }));
  }

  return [];
}

export function applyOmiMove(state: OmiState, move: OmiMove): OmiState {
  const legal = getOmiLegalMoves(state, move.seat);
  const isLegal = legal.some((m) => {
    if (m.type !== move.type) return false;
    if (m.type === "select_trump" && move.type === "select_trump") {
      return m.suit === move.suit;
    }
    if (m.type === "play_card" && move.type === "play_card") {
      return m.cardId === move.cardId;
    }
    return false;
  });

  if (!isLegal) {
    throw new Error(`Illegal Omi move attempted by seat ${move.seat}.`);
  }

  // Phase 1 -> Phase 2: select trump and deal remaining 4 cards per player
  if (move.type === "select_trump") {
    const nextHands: [Card[], Card[], Card[], Card[]] = [
      [...state.hands[0]],
      [...state.hands[1]],
      [...state.hands[2]],
      [...state.hands[3]],
    ];

    let cursor = 0;
    for (let offset = 0; offset < 4; offset += 1) {
      const seat = ((state.trumpSelector + offset) % 4) as Seat;
      const extra = state.remainingDeck.slice(cursor, cursor + 4);
      cursor += 4;
      nextHands[seat] = sortHand(
        [...nextHands[seat], ...extra],
        move.suit,
        RANKS_32
      );
    }

    return {
      ...state,
      phase: "playing",
      trumpSuit: move.suit,
      activeSeat: state.trumpSelector,
      hands: nextHands,
      remainingDeck: [],
    };
  }

  // Playing a card
  const seatHand = state.hands[move.seat];
  const cardIndex = seatHand.findIndex((c) => c.id === move.cardId);
  const playedCard = seatHand[cardIndex];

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

  // Trick still in progress
  if (nextTrick.length < 4) {
    return {
      ...state,
      hands: nextHands,
      currentTrick: nextTrick,
      activeSeat: getNextSeat(move.seat),
    };
  }

  // Trick complete (4 cards played)
  const { winnerSeat, wasTrumpCut } = evaluateOmiTrickWinner(
    nextTrick,
    state.trumpSuit
  );
  const winnerTeam = getTeamForSeat(winnerSeat);
  const nextTricksWon: [number, number] = [
    state.tricksWon[0] + (winnerTeam === 0 ? 1 : 0),
    state.tricksWon[1] + (winnerTeam === 1 ? 1 : 0),
  ];
  const nextTricksPlayed = state.tricksPlayed + 1;
  const roundFinished = nextTricksPlayed >= OMI_TRICKS_PER_ROUND;

  return {
    ...state,
    phase: roundFinished ? "round_end" : "playing",
    hands: nextHands,
    currentTrick: [],
    lastTrick: {
      cards: nextTrick,
      winnerSeat,
      winnerTeam,
      wasTrumpCut,
    },
    tricksPlayed: nextTricksPlayed,
    tricksWon: nextTricksWon,
    activeSeat: winnerSeat,
  };
}

export function isOmiRoundOver(state: OmiState): boolean {
  return (
    state.phase === "round_end" || state.tricksPlayed >= OMI_TRICKS_PER_ROUND
  );
}

export function scoreOmiRound(state: OmiState): {
  nextState: OmiState;
  result: RoundScoreResult;
} {
  const [team0Tricks, team1Tricks] = state.tricksWon;

  // 4-4 Tie: carry-over token stacks for next non-tied round
  if (team0Tricks === 4 && team1Tricks === 4) {
    const nextCarryOver = state.carryOverTokens + 1;
    const result: RoundScoreResult = {
      winnerTeam: null,
      pointsAwarded: 0,
      carryOverAfter: nextCarryOver,
      isTie: true,
      summaryEn: `4–4 Tie! +1 carry-over token (${nextCarryOver} staked on next round).`,
      summarySi: `4–4 සමයි! ඊළඟ වටයට +1 අමතර ටෝකනයක් (මුළු අමතර: ${nextCarryOver}).`,
    };

    const nextState = dealOmiRound({
      seed: state.seed,
      roundNumber: state.roundNumber + 1,
      dealer: getNextSeat(state.dealer),
      teamTokens: state.teamTokens,
      carryOverTokens: nextCarryOver,
      lastRoundResult: result,
    });

    return { nextState, result };
  }

  const winnerTeam: Team = team0Tricks > team1Tricks ? 0 : 1;
  const winnerTricks = Math.max(team0Tricks, team1Tricks);

  // Authentic Sri Lankan Omi scoring:
  // Kapothi (8-0) = 3 tokens, defending team win = 2 tokens, trump team win = 1 token, plus carry-over
  let baseTokens = 1;
  if (winnerTricks === OMI_TRICKS_PER_ROUND) {
    baseTokens = 3;
  } else if (winnerTeam !== state.trumpTeam) {
    baseTokens = 2;
  }

  const totalAwarded = baseTokens + state.carryOverTokens;
  const nextTokens: [number, number] = [
    state.teamTokens[0] + (winnerTeam === 0 ? totalAwarded : 0),
    state.teamTokens[1] + (winnerTeam === 1 ? totalAwarded : 0),
  ];

  const isKapothi = winnerTricks === OMI_TRICKS_PER_ROUND;
  const teamLabelEn = winnerTeam === 0 ? "Your Team" : "Opponents";
  const teamLabelSi = winnerTeam === 0 ? "ඔබේ කණ්ඩායම" : "ප්‍රතිවාදීන්";

  const result: RoundScoreResult = {
    winnerTeam,
    pointsAwarded: totalAwarded,
    carryOverAfter: 0,
    isTie: false,
    summaryEn: isKapothi
      ? `Kapothi (8–0)! ${teamLabelEn} earned +${totalAwarded} tokens.`
      : `${teamLabelEn} won ${winnerTricks}–${8 - winnerTricks} (+${totalAwarded} token${totalAwarded === 1 ? "" : "s"}).`,
    summarySi: isKapothi
      ? `කපෝති (8–0)! ${teamLabelSi} ටෝකන් +${totalAwarded}ක් දිනාගත්තා.`
      : `${teamLabelSi} ${winnerTricks}–${8 - winnerTricks} ලෙස ජයගත්තා (ටෝකන් +${totalAwarded}).`,
  };

  if (nextTokens[winnerTeam] >= OMI_TARGET_TOKENS) {
    return {
      nextState: {
        ...state,
        phase: "match_end",
        teamTokens: nextTokens,
        carryOverTokens: 0,
        winnerTeam,
        lastRoundResult: result,
      },
      result,
    };
  }

  const nextState = dealOmiRound({
    seed: state.seed,
    roundNumber: state.roundNumber + 1,
    dealer: getNextSeat(state.dealer),
    teamTokens: nextTokens,
    carryOverTokens: 0,
    lastRoundResult: result,
  });

  return { nextState, result };
}
