import { SUITS } from "../../deck";
import { type Card, getPartnerSeat, type Seat, type Suit } from "../../types";
import {
  evaluateOmiTrickWinner,
  getOmiLegalMoves,
  getOmiRankStrength,
} from "./rules";
import type { OmiMove, OmiState } from "./types";

function scoreSuitForTrump(hand: readonly Card[], suit: Suit): number {
  const cards = hand.filter((c) => c.suit === suit);
  if (cards.length === 0) return -1;

  let score = cards.length * 2.2;
  for (const card of cards) {
    switch (card.rank) {
      case "A":
        score += 4.0;
        break;
      case "K":
        score += 3.0;
        break;
      case "Q":
        score += 2.0;
        break;
      case "J":
        score += 1.4;
        break;
      case "10":
        score += 0.9;
        break;
      default:
        score += 0.4;
    }
  }
  return score;
}

function lowestCard(cards: readonly Card[]): Card {
  return [...cards].sort(
    (a, b) => getOmiRankStrength(a.rank) - getOmiRankStrength(b.rank)
  )[0];
}

function highestCard(cards: readonly Card[]): Card {
  return [...cards].sort(
    (a, b) => getOmiRankStrength(b.rank) - getOmiRankStrength(a.rank)
  )[0];
}

/**
 * Smart Omi Bot AI:
 * - Picks strongest suit by length + honors during trump selection.
 * - Follows suit legally.
 * - Avoids trumping partner's currently winning card.
 * - Leads strong non-trump cards and saves trumps smartly.
 */
export function getOmiBotMove(state: OmiState, seat: Seat): OmiMove {
  const legal = getOmiLegalMoves(state, seat);
  if (legal.length === 0) {
    throw new Error(`No legal Omi moves for bot at seat ${seat}.`);
  }

  // Phase 1: Trump Selection
  if (state.phase === "trump_select") {
    const hand = state.hands[seat];
    let bestSuit: Suit = SUITS[0];
    let bestScore = -Infinity;

    for (const suit of SUITS) {
      const s = scoreSuitForTrump(hand, suit);
      if (s > bestScore) {
        bestScore = s;
        bestSuit = suit;
      }
    }

    return {
      type: "select_trump",
      seat,
      suit: bestSuit,
    };
  }

  // Phase 2: Card Play
  const legalIds = new Set(
    legal
      .filter((m): m is Extract<OmiMove, { type: "play_card" }> => m.type === "play_card")
      .map((m) => m.cardId)
  );
  const playableCards = state.hands[seat].filter((c) => legalIds.has(c.id));
  const trumpSuit = state.trumpSuit;

  // Case A: Leading the trick
  if (state.currentTrick.length === 0) {
    const nonTrumps = trumpSuit
      ? playableCards.filter((c) => c.suit !== trumpSuit)
      : playableCards;

    if (nonTrumps.length > 0) {
      // Lead a high non-trump honor (Ace/King) if available, else strongest non-trump
      const topNonTrump = highestCard(nonTrumps);
      if (getOmiRankStrength(topNonTrump.rank) >= 6) {
        return { type: "play_card", seat, cardId: topNonTrump.id };
      }
      // Otherwise lead from longest non-trump suit (highest card) to build pressure
      const bySuit = new Map<Suit, Card[]>();
      for (const c of nonTrumps) {
        const list = bySuit.get(c.suit) ?? [];
        list.push(c);
        bySuit.set(c.suit, list);
      }
      let bestSuitCards = nonTrumps;
      let maxLen = 0;
      for (const list of bySuit.values()) {
        if (list.length > maxLen) {
          maxLen = list.length;
          bestSuitCards = list;
        }
      }
      return { type: "play_card", seat, cardId: highestCard(bestSuitCards).id };
    }

    // Only trumps left -> lead highest trump
    return { type: "play_card", seat, cardId: highestCard(playableCards).id };
  }

  // Case B: Following in a trick
  const leadSuit = state.currentTrick[0].card.suit;
  const partnerSeat = getPartnerSeat(seat);
  const currentEval = evaluateOmiTrickWinner(state.currentTrick, trumpSuit);
  const partnerIsWinning = currentEval.winnerSeat === partnerSeat;
  const winningCard = currentEval.winningCard;

  const hasLeadSuit = playableCards.some((c) => c.suit === leadSuit);

  // Subcase B1: Must follow lead suit
  if (hasLeadSuit) {
    if (partnerIsWinning) {
      // Partner is already winning -> play lowest card to conserve strength
      return { type: "play_card", seat, cardId: lowestCard(playableCards).id };
    }

    // Opponent is winning; if already cut by trump (and lead wasn't trump), we can't beat it
    if (trumpSuit && winningCard.suit === trumpSuit && leadSuit !== trumpSuit) {
      return { type: "play_card", seat, cardId: lowestCard(playableCards).id };
    }

    // Try cheapest card that beats opponent's winning card
    const winningStrength = getOmiRankStrength(winningCard.rank);
    const beaters = playableCards.filter(
      (c) => getOmiRankStrength(c.rank) > winningStrength
    );
    if (beaters.length > 0) {
      return { type: "play_card", seat, cardId: lowestCard(beaters).id };
    }

    return { type: "play_card", seat, cardId: lowestCard(playableCards).id };
  }

  // Subcase B2: Void in lead suit (can trump cut or discard)
  const nonTrumps = trumpSuit
    ? playableCards.filter((c) => c.suit !== trumpSuit)
    : playableCards;
  const trumps = trumpSuit
    ? playableCards.filter((c) => c.suit === trumpSuit)
    : [];

  // NEVER trump partner's winning card unless forced
  if (partnerIsWinning) {
    if (nonTrumps.length > 0) {
      return { type: "play_card", seat, cardId: lowestCard(nonTrumps).id };
    }
    return { type: "play_card", seat, cardId: lowestCard(playableCards).id };
  }

  // Opponent is winning: cut with cheapest winning trump if possible
  if (trumps.length > 0) {
    if (winningCard.suit === trumpSuit) {
      const overTrumps = trumps.filter(
        (c) =>
          getOmiRankStrength(c.rank) > getOmiRankStrength(winningCard.rank)
      );
      if (overTrumps.length > 0) {
        return { type: "play_card", seat, cardId: lowestCard(overTrumps).id };
      }
    } else {
      return { type: "play_card", seat, cardId: lowestCard(trumps).id };
    }
  }

  // Otherwise discard lowest non-trump (or lowest card if only losing trumps)
  if (nonTrumps.length > 0) {
    return { type: "play_card", seat, cardId: lowestCard(nonTrumps).id };
  }
  return { type: "play_card", seat, cardId: lowestCard(playableCards).id };
}
