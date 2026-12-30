"use client";

import { motion } from "framer-motion";
import type { Card, Suit } from "@/lib/card-engine/types";
import { cn } from "@/lib/utils";

interface PlayingCardProps {
  card?: Card;
  faceDown?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
  playable?: boolean;
  dimmed?: boolean;
  isTrump?: boolean;
  highlighted?: boolean;
  onClick?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<PlayingCardProps["size"]>, string> = {
  xs: "w-7 h-10 rounded-[5px]",
  sm: "w-12 h-[70px] rounded-md",
  md: "w-[58px] h-[84px] rounded-lg",
  lg: "w-[66px] h-[96px] rounded-lg",
};

function SuitSvg({
  suit,
  className,
}: {
  suit: Suit;
  className?: string;
}) {
  switch (suit) {
    case "spades":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2C9 6.5 4 10.2 4 14.2c0 2.5 1.9 4.3 4.2 4.3 1.4 0 2.5-.6 3.1-1.5-.1 1.7-.7 3.1-1.8 4.2h5c-1.1-1.1-1.7-2.5-1.8-4.2.6.9 1.7 1.5 3.1 1.5 2.3 0 4.2-1.8 4.2-4.3C20 10.2 15 6.5 12 2z" />
        </svg>
      );
    case "hearts":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case "diamonds":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2L4.5 12 12 22l7.5-10L12 2z" />
        </svg>
      );
    case "clubs":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.5a4 4 0 0 0-3.2 6.4 4.1 4.1 0 1 0 2.5 7.2c-.1 1.7-.7 3.1-1.8 4.4h5c-1.1-1.3-1.7-2.7-1.8-4.4a4.1 4.1 0 1 0 2.5-7.2A4 4 0 0 0 12 2.5z" />
        </svg>
      );
  }
}

export function PlayingCard({
  card,
  faceDown = false,
  size = "md",
  playable = false,
  dimmed = false,
  isTrump = false,
  highlighted = false,
  onClick,
  className,
}: PlayingCardProps) {
  const isRed = card?.suit === "hearts" || card?.suit === "diamonds";
  const interactive = Boolean(onClick) && playable && !dimmed;

  return (
    <motion.button
      type="button"
      disabled={!interactive}
      onClick={interactive ? onClick : undefined}
      initial={false}
      animate={{ rotateY: faceDown ? 180 : 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      style={{ transformStyle: "preserve-3d" }}
      className={cn(
        "relative select-none shrink-0 text-left focus:outline-none",
        SIZE_CLASSES[size],
        interactive ? "cursor-pointer" : "cursor-default",
        dimmed && "opacity-40 saturate-50",
        className
      )}
      aria-label={
        faceDown || !card ? "Hidden card" : `${card.rank} of ${card.suit}`
      }
    >
      {/* Front Face */}
      <div
        style={{ backfaceVisibility: "hidden" }}
        className={cn(
          "absolute inset-0 rounded-[inherit] bg-[#FAFAFA] border flex flex-col justify-between p-1.5 overflow-hidden",
          highlighted
            ? "border-[#10B981] ring-2 ring-[#10B981]"
            : playable
              ? "border-[#F59E0B] ring-1 ring-[#F59E0B]/70"
              : "border-[#2A2A2A]"
        )}
      >
        {card && (
          <>
            {/* Top-left rank & suit */}
            <div
              className={cn(
                "flex flex-col items-center leading-none w-fit",
                isRed ? "text-[#DC2626]" : "text-[#111111]"
              )}
            >
              <span
                className={cn(
                  "font-bold tracking-tighter",
                  size === "sm" ? "text-[11px]" : "text-xs"
                )}
              >
                {card.rank}
              </span>
              <SuitSvg
                suit={card.suit}
                className={size === "sm" ? "w-2.5 h-2.5 mt-0.5" : "w-3 h-3 mt-0.5"}
              />
            </div>

            {/* Center Suit Emblem */}
            <div
              className={cn(
                "absolute inset-0 flex items-center justify-center pointer-events-none",
                isRed ? "text-[#DC2626]" : "text-[#111111]"
              )}
            >
              <SuitSvg
                suit={card.suit}
                className={
                  size === "sm"
                    ? "w-4 h-4 opacity-90"
                    : size === "lg"
                      ? "w-7 h-7 opacity-90"
                      : "w-6 h-6 opacity-90"
                }
              />
            </div>

            {/* Subtle Gold Trump Dot */}
            {isTrump && (
              <span
                title="Trump"
                className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#F59E0B]"
              />
            )}

            {/* Bottom-right rotated rank & suit */}
            <div
              className={cn(
                "flex flex-col items-center leading-none w-fit self-end rotate-180",
                isRed ? "text-[#DC2626]" : "text-[#111111]"
              )}
            >
              <span
                className={cn(
                  "font-bold tracking-tighter",
                  size === "sm" ? "text-[11px]" : "text-xs"
                )}
              >
                {card.rank}
              </span>
              <SuitSvg
                suit={card.suit}
                className={size === "sm" ? "w-2.5 h-2.5 mt-0.5" : "w-3 h-3 mt-0.5"}
              />
            </div>
          </>
        )}
      </div>

      {/* Back Face — Luxury Obsidian + Gold-Accented SKTech Wordmark */}
      <div
        style={{
          backfaceVisibility: "hidden",
          transform: "rotateY(180deg)",
        }}
        className="absolute inset-0 rounded-[inherit] bg-[#141414] border border-[#2A2A2A] p-1 flex items-center justify-center overflow-hidden"
      >
        <div className="w-full h-full rounded-[4px] border border-[#F59E0B]/40 bg-black flex flex-col items-center justify-center">
          {size === "xs" ? (
            <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
          ) : (
            <>
              <span className="text-[9px] leading-none tracking-tight text-white">
                <span className="font-sans font-bold">SK</span>
                <span className="font-serif italic text-[#F59E0B]">Tech</span>
              </span>
              <span className="mt-1 h-0.5 w-4 rounded-full bg-[#F59E0B]/60" />
            </>
          )}
        </div>
      </div>
    </motion.button>
  );
}
