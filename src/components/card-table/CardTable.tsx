"use client";

import type React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  type Card,
  type PlayedCard,
  type Seat,
  type Suit,
  SUIT_SYMBOLS,
} from "@/lib/card-engine/types";
import { cn } from "@/lib/utils";
import { PlayerHand } from "./PlayerHand";
import { PlayingCard } from "./PlayingCard";

interface SeatMeta {
  name: string;
  cardCount: number;
}

interface CardTableProps {
  seats: Record<Seat, SeatMeta>;
  activeSeat: Seat;
  trumpSuit: Suit | null;
  trumpLabel?: string;
  bidBadge?: string | null;
  closedTrumpSlot?: React.ReactNode;
  trickCards: readonly PlayedCard[];
  winningSeat?: Seat | null;
  playerCards: readonly Card[];
  legalCardIds: ReadonlySet<string>;
  isMyTurn: boolean;
  statusMessage?: string;
  /** In-table overlay (e.g. Trump Select / Bidding) that keeps PlayerHand visible below */
  centerOverlay?: React.ReactNode;
  /** Fullscreen viewport modal (e.g. Pause / Match Over) so tall summaries never clip */
  modalOverlay?: React.ReactNode;
  onPlayCard: (card: Card) => void;
}

const TRICK_OFFSET: Record<
  Seat,
  { initial: { x: number; y: number }; target: { x: number; y: number; rotate: number } }
> = {
  0: { initial: { x: 0, y: 72 }, target: { x: 0, y: 24, rotate: -2 } },
  1: { initial: { x: 84, y: 0 }, target: { x: 34, y: 0, rotate: 6 } },
  2: { initial: { x: 0, y: -72 }, target: { x: 0, y: -24, rotate: 2 } },
  3: { initial: { x: -84, y: 0 }, target: { x: -34, y: 0, rotate: -6 } },
};

function OpponentBadge({
  name,
  cardCount,
  isActive,
  orientation = "horizontal",
}: {
  name: string;
  cardCount: number;
  isActive: boolean;
  orientation?: "horizontal" | "vertical";
}) {
  const visibleBacks = Math.min(cardCount, 4);

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-xl border bg-black px-2.5 py-1.5 transition-colors",
        orientation === "vertical" && "flex-col px-2 py-2",
        isActive ? "border-[#F59E0B] ring-1 ring-[#F59E0B]" : "border-[#2A2A2A]"
      )}
    >
      <div className="flex items-center gap-1.5">
        <span
          className={cn(
            "h-2 w-2 rounded-full shrink-0",
            isActive ? "bg-[#F59E0B]" : "bg-[#2A2A2A]"
          )}
        />
        <span className="text-[11px] font-medium text-white whitespace-nowrap">
          {name}
        </span>
      </div>

      <div className="flex items-center">
        {Array.from({ length: visibleBacks }).map((_, idx) => (
          <div key={idx} className={idx === 0 ? "" : "-ml-4"}>
            <PlayingCard faceDown size="xs" />
          </div>
        ))}
        {cardCount > 0 && (
          <span className="ml-1.5 text-[10px] font-mono text-neutral-400 tabular-nums">
            {cardCount}
          </span>
        )}
      </div>
    </div>
  );
}

export function CardTable({
  seats,
  activeSeat,
  trumpSuit,
  trumpLabel,
  bidBadge,
  closedTrumpSlot,
  trickCards,
  winningSeat,
  playerCards,
  legalCardIds,
  isMyTurn,
  statusMessage,
  centerOverlay,
  modalOverlay,
  onPlayCard,
}: CardTableProps) {
  const isRedTrump = trumpSuit === "hearts" || trumpSuit === "diamonds";

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Dark-Felt Oval Table */}
      <div className="relative w-full min-h-[340px] rounded-[32px] border border-[#2A2A2A] bg-[#141414] p-3 flex flex-col justify-between overflow-hidden">
        {/* Inner Subtle Felt Ring */}
        <div className="pointer-events-none absolute inset-3 rounded-[24px] border border-[#2A2A2A]/70" />

        {/* Top Row: Trump/Bid Badges + Top Seat (Partner) */}
        <div className="relative z-10 flex items-start justify-between gap-2">
          {/* Trump & Optional Bid Badge */}
          <div className="flex flex-col gap-1 min-w-[72px]">
            {trumpSuit && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#F59E0B]/40 bg-black px-2 py-1 w-fit">
                <span
                  className={cn(
                    "text-sm leading-none",
                    isRedTrump ? "text-[#EF4444]" : "text-white"
                  )}
                >
                  {SUIT_SYMBOLS[trumpSuit]}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                  {trumpLabel ?? "Trump"}
                </span>
              </div>
            )}
            {bidBadge && (
              <span className="inline-flex items-center rounded-lg border border-[#2A2A2A] bg-black px-2 py-0.5 text-[10px] font-medium text-neutral-300 w-fit">
                {bidBadge}
              </span>
            )}
          </div>

          {/* Seat 2: Top (Partner) */}
          <OpponentBadge
            name={seats[2].name}
            cardCount={seats[2].cardCount}
            isActive={activeSeat === 2}
          />

          <div className="min-w-[72px] flex justify-end">
            {closedTrumpSlot}
          </div>
        </div>

        {/* Middle Row: Left Opponent, Center Trick Pile, Right Opponent */}
        <div className="relative z-10 flex items-center justify-between gap-2 my-4">
          {/* Seat 3: Left Opponent */}
          <OpponentBadge
            name={seats[3].name}
            cardCount={seats[3].cardCount}
            isActive={activeSeat === 3}
            orientation="vertical"
          />

          {/* Center Animated Trick Pile */}
          <div className="relative flex-1 h-40 flex items-center justify-center">
            <AnimatePresence>
              {trickCards.map((entry) => {
                const pos = TRICK_OFFSET[entry.seat];
                const isWinner =
                  winningSeat !== undefined &&
                  winningSeat !== null &&
                  winningSeat === entry.seat;

                return (
                  <motion.div
                    key={`${entry.seat}-${entry.card.id}`}
                    initial={{
                      opacity: 0,
                      scale: 0.78,
                      x: pos.initial.x,
                      y: pos.initial.y,
                    }}
                    animate={{
                      opacity: 1,
                      scale: isWinner ? 1.06 : 1,
                      x: pos.target.x,
                      y: pos.target.y,
                      rotate: pos.target.rotate,
                    }}
                    exit={{ opacity: 0, scale: 0.75, y: -12 }}
                    transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    className="absolute"
                  >
                    <PlayingCard
                      card={entry.card}
                      size="sm"
                      isTrump={trumpSuit === entry.card.suit}
                      highlighted={isWinner}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Seat 1: Right Opponent */}
          <OpponentBadge
            name={seats[1].name}
            cardCount={seats[1].cardCount}
            isActive={activeSeat === 1}
            orientation="vertical"
          />
        </div>

        {/* Bottom Felt Status Strip */}
        <div className="relative z-10 flex items-center justify-center">
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors",
              isMyTurn
                ? "border-[#F59E0B] bg-black text-[#F59E0B]"
                : "border-[#2A2A2A] bg-black text-neutral-400"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isMyTurn ? "bg-[#F59E0B]" : "bg-neutral-600"
              )}
            />
            <span>{statusMessage ?? seats[0].name}</span>
          </div>
        </div>

        {/* Optional In-Table Overlay (Trump Selector, Bidding — keeps PlayerHand visible) */}
        <AnimatePresence>
          {centerOverlay && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-3 overflow-y-auto"
            >
              {centerOverlay}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Seat 0 (Bottom — You) Interactive Fanned Hand */}
      <PlayerHand
        cards={playerCards}
        legalCardIds={legalCardIds}
        isMyTurn={isMyTurn}
        trumpSuit={trumpSuit}
        onPlayCard={onPlayCard}
      />

      {/* Optional Full-Viewport Modal Overlay (Pause / Match Over — never clipped) */}
      <AnimatePresence>
        {modalOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          >
            {modalOverlay}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
