"use client";

import { useMemo } from "react";
import { Chess, type PieceSymbol, type Square } from "chess.js";
import { motion } from "framer-motion";
import type { PromotionPiece } from "@/lib/board-engine/games/chess";
import type { PlayerColor } from "@/lib/board-engine/types";
import { cn } from "@/lib/utils";

interface ChessBoardProps {
  fen: string;
  flipped?: boolean;
  selectedSquare: Square | null;
  legalTargets: ReadonlySet<Square>;
  lastMove: { from: Square; to: Square } | null;
  kingInCheckSquare: Square | null;
  disabled?: boolean;
  pendingPromotion?: {
    from: Square;
    to: Square;
    color: PlayerColor;
  } | null;
  onSquareClick: (square: Square) => void;
  onSelectPromotion?: (piece: PromotionPiece) => void;
  onCancelPromotion?: () => void;
}

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"] as const;

export function ChessPieceSvg({
  type,
  color,
  className,
}: {
  type: PieceSymbol;
  color: PlayerColor;
  className?: string;
}) {
  const fill = color === "w" ? "#FFFFFF" : "#121212";
  const stroke = color === "w" ? "#141414" : "#E5E5E5";
  const accent = color === "w" ? "#2A2A2A" : "#F59E0B";

  switch (type) {
    case "k":
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22.5 11.63V6M20 8h5" stroke={accent} strokeWidth="2" />
            <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
            <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
            <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0" fill="none" />
          </g>
        </svg>
      );
    case "q":
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="6" cy="12" r="2.2" fill={accent} stroke={stroke} />
            <circle cx="14" cy="9" r="2.2" fill={accent} stroke={stroke} />
            <circle cx="22.5" cy="8" r="2.2" fill={accent} stroke={stroke} />
            <circle cx="31" cy="9" r="2.2" fill={accent} stroke={stroke} />
            <circle cx="39" cy="12" r="2.2" fill={accent} stroke={stroke} />
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
          </g>
        </svg>
      );
    case "r":
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
            <path d="M34 14l-3 3H14l-3-3" />
            <path d="M31 17v12.5H14V17" />
            <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
          </g>
        </svg>
      );
    case "b":
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z" />
            <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
            <circle cx="22.5" cy="8" r="2.2" fill={accent} stroke={stroke} />
            <path d="M22.5 15.5v5M20 18h5" stroke={accent} strokeWidth="1.8" />
          </g>
        </svg>
      );
    case "n":
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
            <circle cx="15" cy="15.5" r="1.1" fill={accent} stroke="none" />
          </g>
        </svg>
      );
    case "p":
    default:
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <path
            d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function ChessBoard({
  fen,
  flipped = false,
  selectedSquare,
  legalTargets,
  lastMove,
  kingInCheckSquare,
  disabled = false,
  pendingPromotion,
  onSquareClick,
  onSelectPromotion,
  onCancelPromotion,
}: ChessBoardProps) {
  const boardMap = useMemo(() => {
    const chess = new Chess(fen);
    const map = new Map<Square, { type: PieceSymbol; color: PlayerColor }>();
    for (const row of chess.board()) {
      for (const cell of row) {
        if (cell) {
          map.set(cell.square as Square, {
            type: cell.type,
            color: cell.color as PlayerColor,
          });
        }
      }
    }
    return map;
  }, [fen]);

  const orderedRanks = flipped ? [...RANKS].reverse() : RANKS;
  const orderedFiles = flipped ? [...FILES].reverse() : FILES;

  return (
    <div className="relative w-full aspect-square rounded-xl border border-[#2A2A2A] bg-[#141414] overflow-hidden select-none">
      <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
        {orderedRanks.map((rank, rIdx) =>
          orderedFiles.map((file, fIdx) => {
            const square = `${file}${rank}` as Square;
            const fileNum = FILES.indexOf(file);
            const rankNum = RANKS.indexOf(rank);
            const isLight = (fileNum + rankNum) % 2 === 0;
            const piece = boardMap.get(square);
            const isSelected = selectedSquare === square;
            const isTarget = legalTargets.has(square);
            const isLastMove =
              lastMove !== null &&
              (lastMove.from === square || lastMove.to === square);
            const isInCheck = kingInCheckSquare === square;

            return (
              <button
                key={square}
                type="button"
                disabled={disabled}
                onClick={() => onSquareClick(square)}
                aria-label={`${square}${piece ? ` ${piece.color === "w" ? "white" : "black"} ${piece.type}` : ""}`}
                className={cn(
                  "relative flex items-center justify-center transition-colors focus:outline-none",
                  isLight ? "bg-[#262626]" : "bg-[#141414]",
                  !disabled && "cursor-pointer",
                  isLastMove && "bg-[#F59E0B]/20",
                  isSelected && "ring-2 ring-inset ring-[#F59E0B]",
                  isInCheck && "bg-[#EF4444]/35 ring-2 ring-inset ring-[#EF4444]"
                )}
              >
                {/* Edge Coordinates */}
                {fIdx === 0 && (
                  <span className="pointer-events-none absolute top-0.5 left-1 text-[8px] font-mono text-neutral-500 leading-none">
                    {rank}
                  </span>
                )}
                {rIdx === 7 && (
                  <span className="pointer-events-none absolute bottom-0.5 right-1 text-[8px] font-mono text-neutral-500 leading-none">
                    {file}
                  </span>
                )}

                {/* Legal Move Target Indicator */}
                {isTarget && !piece && (
                  <span className="pointer-events-none h-2.5 w-2.5 rounded-full bg-[#F59E0B]/85" />
                )}
                {isTarget && piece && (
                  <span className="pointer-events-none absolute inset-1 rounded-full border-2 border-[#F59E0B]" />
                )}

                {/* Chess Piece SVG */}
                {piece && (
                  <motion.div
                    key={`${square}-${piece.color}-${piece.type}`}
                    initial={{ scale: 0.85, opacity: 0.7 }}
                    animate={{ scale: isSelected ? 1.08 : 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 360, damping: 24 }}
                    className="w-[82%] h-[82%] flex items-center justify-center pointer-events-none"
                  >
                    <ChessPieceSvg
                      type={piece.type}
                      color={piece.color}
                      className="w-full h-full"
                    />
                  </motion.div>
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Pawn Promotion Modal */}
      {pendingPromotion && onSelectPromotion && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose promotion piece"
          className="absolute inset-0 z-20 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-[260px] rounded-2xl border border-[#2A2A2A] bg-[#141414] p-4 space-y-3 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
              Promote Pawn
            </p>
            <div className="grid grid-cols-4 gap-2">
              {(["q", "r", "b", "n"] as PromotionPiece[]).map((piece) => (
                <button
                  key={piece}
                  type="button"
                  onClick={() => onSelectPromotion(piece)}
                  aria-label={`Promote to ${piece}`}
                  className="aspect-square rounded-xl border border-[#2A2A2A] bg-black p-1.5 hover:border-[#F59E0B] transition-colors flex items-center justify-center cursor-pointer"
                >
                  <ChessPieceSvg
                    type={piece}
                    color={pendingPromotion.color}
                    className="w-full h-full"
                  />
                </button>
              ))}
            </div>
            {onCancelPromotion && (
              <button
                type="button"
                onClick={onCancelPromotion}
                className="text-xs text-neutral-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
