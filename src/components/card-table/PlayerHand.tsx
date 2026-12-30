"use client";

import { motion } from "framer-motion";
import type { Card, Suit } from "@/lib/card-engine/types";
import { PlayingCard } from "./PlayingCard";

interface PlayerHandProps {
  cards: readonly Card[];
  legalCardIds: ReadonlySet<string>;
  isMyTurn: boolean;
  trumpSuit?: Suit | null;
  onPlayCard: (card: Card) => void;
}

export function PlayerHand({
  cards,
  legalCardIds,
  isMyTurn,
  trumpSuit,
  onPlayCard,
}: PlayerHandProps) {
  const count = cards.length;
  const overlapClass =
    count >= 7
      ? "-ml-5 sm:-ml-4"
      : count >= 5
        ? "-ml-3.5 sm:-ml-2.5"
        : "-ml-1.5";

  return (
    <div className="w-full flex items-end justify-center pt-3 pb-1 min-h-[112px]">
      <div className="flex items-end justify-center px-2">
        {cards.map((card, index) => {
          const isPlayable = isMyTurn && legalCardIds.has(card.id);
          const isDimmed = isMyTurn && !legalCardIds.has(card.id);
          const mid = (count - 1) / 2;
          const offset = index - mid;
          const rotateDeg = offset * (count >= 7 ? 2.4 : 3.2);
          const arcY = Math.abs(offset) * (count >= 7 ? 2.2 : 2.5);

          return (
            <motion.div
              key={card.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.9 }}
              animate={{
                opacity: 1,
                y: arcY,
                rotate: rotateDeg,
                scale: 1,
              }}
              exit={{ opacity: 0, y: -36, scale: 0.85 }}
              whileHover={isPlayable ? { y: arcY - 14, zIndex: 30 } : undefined}
              whileTap={isPlayable ? { scale: 0.97 } : undefined}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              style={{ zIndex: index + 1 }}
              className={index === 0 ? "" : overlapClass}
            >
              <PlayingCard
                card={card}
                size="md"
                playable={isPlayable}
                dimmed={isDimmed}
                isTrump={trumpSuit === card.suit}
                onClick={() => onPlayCard(card)}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
