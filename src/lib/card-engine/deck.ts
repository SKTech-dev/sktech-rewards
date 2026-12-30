import type { Card, OmiRank, Rank, Suit } from "./types";

export const SUITS: readonly Suit[] = ["spades", "hearts", "clubs", "diamonds"];

export const RANKS_32: readonly OmiRank[] = [
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
  "A",
];

export const RANKS_52: readonly Rank[] = [
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
  "A",
];

/**
 * FNV-1a 32-bit string hash for deterministic seed conversion.
 */
export function hashSeed(seed: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Mulberry32 deterministic PRNG returning floats in [0, 1).
 */
export function createPrng(seed: string): () => number {
  let a = hashSeed(seed) || 1;
  return function nextRandom(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Creates a standard 32-card Omi / 304 deck (7 through A).
 */
export function createDeck32(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS_32) {
      deck.push({
        id: `${rank}_${suit}`,
        suit,
        rank,
      });
    }
  }
  return deck;
}

/**
 * Creates a standard 52-card deck (for future Seetu Atti or other games).
 */
export function createDeck52(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS_52) {
      deck.push({
        id: `${rank}_${suit}`,
        suit,
        rank,
      });
    }
  }
  return deck;
}

/**
 * Deterministic Fisher-Yates shuffle using Mulberry32 PRNG.
 * Does not mutate the input array.
 */
export function shuffleDeck(cards: readonly Card[], seed: string): Card[] {
  const copy = [...cards];
  const rand = createPrng(seed);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Sorts a hand cleanly by alternating color suits (with trump suit grouped last)
 * and ascending rank strength.
 */
export function sortHand(
  cards: readonly Card[],
  trumpSuit?: Suit | null,
  rankOrder: readonly Rank[] = RANKS_52
): Card[] {
  const suitPriority: Record<Suit, number> = {
    spades: 0,
    hearts: 1,
    clubs: 2,
    diamonds: 3,
  };

  return [...cards].sort((a, b) => {
    const aTrump = trumpSuit && a.suit === trumpSuit ? 1 : 0;
    const bTrump = trumpSuit && b.suit === trumpSuit ? 1 : 0;
    if (aTrump !== bTrump) return aTrump - bTrump;
    if (a.suit !== b.suit) return suitPriority[a.suit] - suitPriority[b.suit];
    return rankOrder.indexOf(a.rank) - rankOrder.indexOf(b.rank);
  });
}
