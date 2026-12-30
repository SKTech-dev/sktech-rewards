import type { Card, Seat, Suit } from "../../types";
import { getSeetuLegalMoves, getSeetuRankStrength } from "./rules";
import type { SeetuMove, SeetuState } from "./types";

function sortByStrengthAsc(cards: readonly Card[]): Card[] {
  return [...cards].sort(
    (a, b) => getSeetuRankStrength(a.rank) - getSeetuRankStrength(b.rank)
  );
}

/**
 * Smart Seetu Atti Bot AI:
 * - Leading: prefers shedding mid/low cards from longer non-voided suits to avoid high-card cut traps.
 * - Following: ducks safely under the current highest card when possible (shedding highest safe card).
 * - Cutting (void): dumps the highest dangerous card (A, K, Q...) to offload risk onto the punished player.
 */
export function getSeetuBotMove(state: SeetuState, seat: Seat): SeetuMove {
  const legal = getSeetuLegalMoves(state, seat);
  if (legal.length === 0) {
    throw new Error(`No legal Seetu Atti moves for bot at seat ${seat}.`);
  }
  if (legal.length === 1) {
    return legal[0];
  }

  const legalIds = new Set(legal.map((m) => m.cardId));
  const playable = state.hands[seat].filter((c) => legalIds.has(c.id));

  // Case A: Leading a round
  if (state.currentTrick.length === 0) {
    const bySuit = new Map<Suit, Card[]>();
    for (const c of playable) {
      const list = bySuit.get(c.suit) ?? [];
      list.push(c);
      bySuit.set(c.suit, list);
    }

    // Prefer longest suit that has NOT been voided/cut yet
    let bestSuitCards: Card[] = playable;
    let bestScore = -Infinity;

    for (const [suit, list] of bySuit.entries()) {
      const isVoided = state.voidedSuits.includes(suit);
      const sorted = sortByStrengthAsc(list);
      const lowestStrength = getSeetuRankStrength(sorted[0].rank);
      // Higher score for longer, unvoided suits with low/mid cards available
      const score = list.length * 4 - (isVoided ? 6 : 0) - lowestStrength * 0.25;
      if (score > bestScore) {
        bestScore = score;
        bestSuitCards = sorted;
      }
    }

    // Shed a low/mid card (avoid leading Ace/King if lower cards exist)
    const sortedBest = sortByStrengthAsc(bestSuitCards);
    const midIdx = Math.min(Math.floor(sortedBest.length / 3), sortedBest.length - 1);
    return {
      type: "play_card",
      seat,
      cardId: sortedBest[midIdx].id,
    };
  }

  // Case B: Following or Cutting
  const leadSuit = state.currentTrick[0].card.suit;
  const isFollowingSuit = playable.every((c) => c.suit === leadSuit);

  // Subcase B1: CUT! (void in lead suit) -> Dump highest dangerous card (A, K, Q...)
  if (!isFollowingSuit) {
    const sortedDesc = sortByStrengthAsc(playable).reverse();
    return {
      type: "play_card",
      seat,
      cardId: sortedDesc[0].id,
    };
  }

  // Subcase B2: Following lead suit
  const sortedAsc = sortByStrengthAsc(playable);
  let highestOnTable = -1;
  for (const entry of state.currentTrick) {
    if (entry.card.suit === leadSuit) {
      const str = getSeetuRankStrength(entry.card.rank);
      if (str > highestOnTable) highestOnTable = str;
    }
  }

  const isLastToAct =
    state.currentTrick.length === state.roundParticipants.length - 1;

  // If last active player to act and following suit, no cut can happen — safe to shed highest card!
  if (isLastToAct) {
    return {
      type: "play_card",
      seat,
      cardId: sortedAsc[sortedAsc.length - 1].id,
    };
  }

  // Otherwise duck under the highest card on table with the highest safe card below it
  const safeUnder = sortedAsc.filter(
    (c) => getSeetuRankStrength(c.rank) < highestOnTable
  );
  if (safeUnder.length > 0) {
    return {
      type: "play_card",
      seat,
      cardId: safeUnder[safeUnder.length - 1].id,
    };
  }

  // Must go over -> play lowest card to minimize risk
  return {
    type: "play_card",
    seat,
    cardId: sortedAsc[0].id,
  };
}
