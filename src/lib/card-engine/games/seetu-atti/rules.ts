import {
  createDeck52,
  RANKS_52,
  shuffleDeck,
  sortHand,
} from "../../deck";
import {
  type Card,
  getNextSeat,
  type PlayedCard,
  type Rank,
  type RoundScoreResult,
  type Seat,
  type Suit,
} from "../../types";
import {
  SEETU_ACE_OF_SPADES_ID,
  type SeetuMove,
  type SeetuState,
} from "./types";

export function getSeetuRankStrength(rank: Rank): number {
  const idx = RANKS_52.indexOf(rank);
  return idx === -1 ? 0 : idx;
}

export function getNextActiveSeat(
  fromSeat: Seat,
  finishedOrder: readonly Seat[]
): Seat {
  let curr = getNextSeat(fromSeat);
  for (let i = 0; i < 4; i += 1) {
    if (!finishedOrder.includes(curr)) return curr;
    curr = getNextSeat(curr);
  }
  return fromSeat;
}

export function getHighestLeadSuitSeat(
  trick: readonly PlayedCard[],
  leadSuit: Suit
): Seat {
  let best = trick[0];
  for (let i = 1; i < trick.length; i += 1) {
    const entry = trick[i];
    if (
      entry.card.suit === leadSuit &&
      getSeetuRankStrength(entry.card.rank) >
        getSeetuRankStrength(best.card.rank)
    ) {
      best = entry;
    }
  }
  return best.seat;
}

export function initSeetuMatch(seed: string): SeetuState {
  const shuffled = shuffleDeck(createDeck52(), `${seed}:seetu:deal`);

  const hands: [Card[], Card[], Card[], Card[]] = [
    sortHand(shuffled.slice(0, 13), null, RANKS_52),
    sortHand(shuffled.slice(13, 26), null, RANKS_52),
    sortHand(shuffled.slice(26, 39), null, RANKS_52),
    sortHand(shuffled.slice(39, 52), null, RANKS_52),
  ];

  // Holder of Ace of Spades leads Round 1
  let starter: Seat = 0;
  for (let s = 0; s < 4; s += 1) {
    if (hands[s].some((c) => c.id === SEETU_ACE_OF_SPADES_ID)) {
      starter = s as Seat;
      break;
    }
  }

  return {
    gameId: "seetu-atti",
    seed,
    phase: "playing",
    roundNumber: 1,
    isFirstMove: true,
    activeSeat: starter,
    roundParticipants: [0, 1, 2, 3],
    hands,
    currentTrick: [],
    discardedCount: 0,
    finishedOrder: [],
    loserSeat: null,
    voidedSuits: [],
    lastEvent: null,
  };
}

export function getSeetuLegalMoves(
  state: SeetuState,
  seat: Seat
): SeetuMove[] {
  if (state.phase !== "playing" || state.activeSeat !== seat) {
    return [];
  }

  const hand = state.hands[seat];
  if (hand.length === 0) return [];

  // Opening move of Round 1 MUST be Ace of Spades
  if (state.isFirstMove) {
    const aceOfSpades = hand.find((c) => c.id === SEETU_ACE_OF_SPADES_ID);
    if (aceOfSpades) {
      return [{ type: "play_card", seat, cardId: aceOfSpades.id }];
    }
  }

  // Leading a round: any card in hand
  if (state.currentTrick.length === 0) {
    return hand.map((card) => ({
      type: "play_card",
      seat,
      cardId: card.id,
    }));
  }

  // Following: must follow lead suit if held; otherwise any card (CUT!)
  const leadSuit = state.currentTrick[0].card.suit;
  const matching = hand.filter((c) => c.suit === leadSuit);
  const playable = matching.length > 0 ? matching : hand;

  return playable.map((card) => ({
    type: "play_card",
    seat,
    cardId: card.id,
  }));
}

export function applySeetuMove(
  state: SeetuState,
  move: SeetuMove
): SeetuState {
  const legal = getSeetuLegalMoves(state, move.seat);
  const isLegal = legal.some((m) => m.cardId === move.cardId);
  if (!isLegal) {
    throw new Error(
      `Illegal Seetu Atti move (${move.cardId}) attempted by seat ${move.seat}.`
    );
  }

  const seatHand = state.hands[move.seat];
  const playedCard = seatHand.find((c) => c.id === move.cardId)!;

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
  const leadSuit = nextTrick[0].card.suit;

  // Check if this card is a CUT (off-suit play after lead)
  const isCut = nextTrick.length > 1 && playedCard.suit !== leadSuit;

  if (isCut) {
    // Immediate punishment: highest lead-suit player picks up the entire center pile (including cut card)
    const beforeCut = nextTrick.slice(0, -1);
    const punishedSeat = getHighestLeadSuitSeat(beforeCut, leadSuit);

    nextHands[punishedSeat] = sortHand(
      [...nextHands[punishedSeat], ...nextTrick.map((p) => p.card)],
      null,
      RANKS_52
    );

    // Any OTHER player who just emptied their hand is Safe; punishedSeat stays in with picked-up pile
    const nextFinished = [...state.finishedOrder];
    for (const entry of nextTrick) {
      if (
        entry.seat !== punishedSeat &&
        nextHands[entry.seat].length === 0 &&
        !nextFinished.includes(entry.seat)
      ) {
        nextFinished.push(entry.seat);
      }
    }

    const remainingSeats = ([0, 1, 2, 3] as Seat[]).filter(
      (s) => !nextFinished.includes(s)
    );
    const matchEnded = remainingSeats.length <= 1;
    const nextVoided = state.voidedSuits.includes(leadSuit)
      ? state.voidedSuits
      : [...state.voidedSuits, leadSuit];

    return {
      ...state,
      phase: matchEnded ? "match_end" : "playing",
      roundNumber: matchEnded ? state.roundNumber : state.roundNumber + 1,
      isFirstMove: false,
      activeSeat: punishedSeat,
      roundParticipants: remainingSeats,
      hands: nextHands,
      currentTrick: [],
      finishedOrder: nextFinished,
      loserSeat: matchEnded ? (remainingSeats[0] ?? null) : null,
      voidedSuits: nextVoided,
      lastEvent: {
        type: "cut",
        cards: nextTrick,
        leadSuit,
        winnerOrPunishedSeat: punishedSeat,
        cutterSeat: move.seat,
        pickedUpCount: nextTrick.length,
      },
    };
  }

  // Not a cut: check if all active participants in this round have played
  if (nextTrick.length < state.roundParticipants.length) {
    const nextSeat = getNextActiveSeat(move.seat, state.finishedOrder);
    return {
      ...state,
      isFirstMove: false,
      activeSeat: nextSeat,
      hands: nextHands,
      currentTrick: nextTrick,
    };
  }

  // No-Cut Round Complete: permanently discard center pile
  const highestSeat = getHighestLeadSuitSeat(nextTrick, leadSuit);
  const nextDiscardedCount = state.discardedCount + nextTrick.length;

  // Mark any players who reached 0 cards as Safe
  const nextFinished = [...state.finishedOrder];
  for (const entry of nextTrick) {
    if (
      nextHands[entry.seat].length === 0 &&
      !nextFinished.includes(entry.seat)
    ) {
      nextFinished.push(entry.seat);
    }
  }

  const remainingSeats = ([0, 1, 2, 3] as Seat[]).filter(
    (s) => !nextFinished.includes(s)
  );
  const matchEnded = remainingSeats.length <= 1;

  const nextLeader = matchEnded
    ? highestSeat
    : nextFinished.includes(highestSeat)
      ? getNextActiveSeat(highestSeat, nextFinished)
      : highestSeat;

  return {
    ...state,
    phase: matchEnded ? "match_end" : "playing",
    roundNumber: matchEnded ? state.roundNumber : state.roundNumber + 1,
    isFirstMove: false,
    activeSeat: nextLeader,
    roundParticipants: remainingSeats,
    hands: nextHands,
    currentTrick: [],
    discardedCount: nextDiscardedCount,
    finishedOrder: nextFinished,
    loserSeat: matchEnded ? (remainingSeats[0] ?? null) : null,
    lastEvent: {
      type: "no_cut",
      cards: nextTrick,
      leadSuit,
      winnerOrPunishedSeat: highestSeat,
      cutterSeat: null,
      pickedUpCount: 0,
    },
  };
}

export function isSeetuRoundOver(state: SeetuState): boolean {
  return state.phase === "match_end";
}

export function scoreSeetuRound(state: SeetuState): {
  nextState: SeetuState;
  result: RoundScoreResult;
} {
  const userSafe = state.loserSeat !== 0;
  return {
    nextState: state,
    result: {
      winnerTeam: userSafe ? 0 : 1,
      pointsAwarded: userSafe ? 1 : 0,
      carryOverAfter: 0,
      isTie: false,
      summaryEn: userSafe
        ? "You finished Safe!"
        : "You were left holding the final cards (Booruwa).",
      summarySi: userSafe
        ? "ඔබ ආරක්ෂිතව අවසන් කළා!"
        : "අවසන් කාඩ්පත් ඔබ අතේ ඉතිරි විය (බූරුවා).",
    },
  };
}
