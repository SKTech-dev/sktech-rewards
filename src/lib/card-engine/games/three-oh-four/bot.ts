import { SUITS } from "../../deck";
import { type Card, getPartnerSeat, type Seat, type Suit } from "../../types";
import {
  evaluate304TrickWinner,
  get304CardPoints,
  get304LegalMoves,
  get304RankStrength,
} from "./rules";
import {
  type ThreeOhFourMove,
  type ThreeOhFourState,
  VALID_304_BIDS,
} from "./types";

function evaluateHandBidCeiling(hand: readonly Card[]): number {
  let jacks = 0;
  let nines = 0;
  let aces = 0;
  let maxSuitLen = 0;
  let bestSuitBonus = 0;

  for (const suit of SUITS) {
    const suitCards = hand.filter((c) => c.suit === suit);
    if (suitCards.length > maxSuitLen) maxSuitLen = suitCards.length;
    const hasJ = suitCards.some((c) => c.rank === "J");
    const has9 = suitCards.some((c) => c.rank === "9");
    if (hasJ && has9) bestSuitBonus = Math.max(bestSuitBonus, 30);
    else if (hasJ && suitCards.length >= 2) bestSuitBonus = Math.max(bestSuitBonus, 15);
  }

  for (const card of hand) {
    if (card.rank === "J") jacks += 1;
    else if (card.rank === "9") nines += 1;
    else if (card.rank === "A") aces += 1;
  }

  // Conservative 304 hand valuation from 4-card deal
  const rawScore =
    120 +
    jacks * 30 +
    nines * 20 +
    aces * 10 +
    (maxSuitLen >= 3 ? 20 : 0) +
    bestSuitBonus;

  if (rawScore < 165) return 0; // Pass
  return Math.min(240, Math.floor(rawScore / 10) * 10);
}

function scoreSuitForClosedTrump(hand: readonly Card[], suit: Suit): number {
  const cards = hand.filter((c) => c.suit === suit);
  if (cards.length === 0) return -1;
  let score = cards.length * 18;
  for (const c of cards) {
    score += get304CardPoints(c.rank) * 1.4;
  }
  return score;
}

function lowestCard(cards: readonly Card[]): Card {
  return [...cards].sort(
    (a, b) => get304RankStrength(a.rank) - get304RankStrength(b.rank)
  )[0];
}

function highestCard(cards: readonly Card[]): Card {
  return [...cards].sort(
    (a, b) => get304RankStrength(b.rank) - get304RankStrength(a.rank)
  )[0];
}

/**
 * Smart 304 Bot AI:
 * - Evaluates J & 9 strength conservatively during bidding.
 * - Selects strongest suit for closed trump (hiding lowest card of that suit so high honors stay playable).
 * - Opens trump smartly when void in a high-point trick (>= 20 pts) where opponents are winning.
 * - Avoids cutting partner's winning high-point trick.
 */
export function get304BotMove(
  state: ThreeOhFourState,
  seat: Seat
): ThreeOhFourMove {
  const legal = get304LegalMoves(state, seat);
  if (legal.length === 0) {
    throw new Error(`No legal 304 moves for bot at seat ${seat}.`);
  }

  // 1. Bidding Phase
  if (state.phase === "bidding") {
    const partnerSeat = getPartnerSeat(seat);
    const partnerHoldsBid = state.highestBidder === partnerSeat;
    const ceiling = evaluateHandBidCeiling(state.hands[seat]);

    // Don't outbid partner unnecessarily unless hand is very strong
    if (partnerHoldsBid && ceiling < state.highestBid + 30) {
      return { type: "pass", seat };
    }

    const minNextBid = VALID_304_BIDS.find((b) => b > state.highestBid);
    if (minNextBid !== undefined && minNextBid <= ceiling) {
      return { type: "bid", seat, amount: minNextBid };
    }

    return { type: "pass", seat };
  }

  // 2. Closed Trump Selection
  if (state.phase === "closed_trump") {
    const hand = state.hands[seat];
    let bestSuit: Suit = hand[0].suit;
    let bestScore = -Infinity;

    for (const suit of SUITS) {
      const s = scoreSuitForClosedTrump(hand, suit);
      if (s > bestScore) {
        bestScore = s;
        bestSuit = suit;
      }
    }

    // Place the lowest card of the strongest suit face-down as closed trump
    const suitCards = hand.filter((c) => c.suit === bestSuit);
    const chosen = lowestCard(suitCards);
    return {
      type: "select_closed_trump",
      seat,
      cardId: chosen.id,
    };
  }

  // 3. Playing Phase
  const canRevealTrump = legal.some((m) => m.type === "reveal_trump");
  const legalCardIds = new Set(
    legal
      .filter(
        (m): m is Extract<ThreeOhFourMove, { type: "play_card" }> =>
          m.type === "play_card"
      )
      .map((m) => m.cardId)
  );
  const playableCards = state.hands[seat].filter((c) => legalCardIds.has(c.id));
  const activeTrump = state.trumpRevealed ? state.trumpSuit : null;

  // Case A: Leading a trick
  if (state.currentTrick.length === 0) {
    const nonTrumps = activeTrump
      ? playableCards.filter((c) => c.suit !== activeTrump)
      : playableCards;
    const pool = nonTrumps.length > 0 ? nonTrumps : playableCards;

    // Lead a Jack (30 pts, unbeatable in non-trump if not cut) if available, else lowest card to probe
    const topCard = highestCard(pool);
    if (topCard.rank === "J") {
      return { type: "play_card", seat, cardId: topCard.id };
    }
    return { type: "play_card", seat, cardId: lowestCard(pool).id };
  }

  // Case B: Following in a trick
  const leadSuit = state.currentTrick[0].card.suit;
  const partnerSeat = getPartnerSeat(seat);
  const currentEval = evaluate304TrickWinner(
    state.currentTrick,
    state.trumpSuit,
    state.trumpRevealed
  );
  const partnerIsWinning = currentEval.winnerSeat === partnerSeat;
  const trickPointsSoFar = currentEval.pointsWon;
  const hasLeadSuit = playableCards.some((c) => c.suit === leadSuit);

  // Subcase B1: Following lead suit
  if (hasLeadSuit) {
    if (partnerIsWinning) {
      // Feed points (10/A) to partner if last seat or partner played J/9, else play lowest
      const isLastToAct = state.currentTrick.length === 3;
      if (isLastToAct || currentEval.winningCard.rank === "J") {
        const pointCards = playableCards.filter(
          (c) => c.rank === "10" || c.rank === "A"
        );
        if (pointCards.length > 0) {
          return {
            type: "play_card",
            seat,
            cardId: highestCard(pointCards).id,
          };
        }
      }
      return { type: "play_card", seat, cardId: lowestCard(playableCards).id };
    }

    // Opponent winning: if already trumped, dump lowest
    if (
      activeTrump &&
      currentEval.winningCard.suit === activeTrump &&
      leadSuit !== activeTrump
    ) {
      return { type: "play_card", seat, cardId: lowestCard(playableCards).id };
    }

    const winStr = get304RankStrength(currentEval.winningCard.rank);
    const beaters = playableCards.filter(
      (c) => get304RankStrength(c.rank) > winStr
    );
    if (beaters.length > 0) {
      return { type: "play_card", seat, cardId: lowestCard(beaters).id };
    }

    return { type: "play_card", seat, cardId: lowestCard(playableCards).id };
  }

  // Subcase B2: Void in lead suit
  if (partnerIsWinning) {
    // NEVER open trump or cut partner's winning high-point trick
    const nonTrumps = activeTrump
      ? playableCards.filter((c) => c.suit !== activeTrump)
      : playableCards;
    const pool = nonTrumps.length > 0 ? nonTrumps : playableCards;
    return { type: "play_card", seat, cardId: lowestCard(pool).id };
  }

  // Opponent is winning and trump is still closed -> Open Trump on valuable tricks (>= 20 pts) or last tricks
  if (canRevealTrump && (trickPointsSoFar >= 20 || state.tricksPlayed >= 5)) {
    return { type: "reveal_trump", seat };
  }

  // If trump is open, try to cut opponent with cheapest winning trump
  if (activeTrump) {
    const trumps = playableCards.filter((c) => c.suit === activeTrump);
    if (trumps.length > 0) {
      if (currentEval.winningCard.suit === activeTrump) {
        const overTrumps = trumps.filter(
          (c) =>
            get304RankStrength(c.rank) >
            get304RankStrength(currentEval.winningCard.rank)
        );
        if (overTrumps.length > 0) {
          return {
            type: "play_card",
            seat,
            cardId: lowestCard(overTrumps).id,
          };
        }
      } else {
        return { type: "play_card", seat, cardId: lowestCard(trumps).id };
      }
    }
  }

  // Otherwise discard lowest non-trump card
  const nonTrumps = activeTrump
    ? playableCards.filter((c) => c.suit !== activeTrump)
    : playableCards;
  const pool = nonTrumps.length > 0 ? nonTrumps : playableCards;
  return { type: "play_card", seat, cardId: lowestCard(pool).id };
}
