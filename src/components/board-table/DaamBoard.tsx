"use client";

import { motion } from "framer-motion";
import {
  coordKey,
  type DaamBoardSize,
  type DaamCoord,
  type DaamMove,
  type DaamPiece,
} from "@/lib/board-engine/games/daam";
import { cn } from "@/lib/utils";

interface DaamBoardProps {
  board: readonly (readonly (DaamPiece | null)[])[];
  boardSize: DaamBoardSize;
  flipped?: boolean;
  selectedSquare: DaamCoord | null;
  chainSquare: DaamCoord | null;
  forcedPieceKeys: ReadonlySet<string>;
  legalTargets: ReadonlySet<string>;
  captureTargetKeys: ReadonlySet<string>;
  lastMove: DaamMove | null;
  disabled?: boolean;
  onSquareClick: (coord: DaamCoord) => void;
}

function DaamDiscSvg({ piece }: { piece: DaamPiece }) {
  const isWhite = piece.color === "w";
  return (
    <svg viewBox="0 0 48 48" className="w-[82%] h-[82%]" aria-hidden="true">
      {/* Outer rim */}
      <circle
        cx="24"
        cy="24"
        r="20"
        fill={isWhite ? "#FFFFFF" : "#1A1A1A"}
        stroke={
          piece.isKing
            ? "#F59E0B"
            : isWhite
              ? "#A3A3A3"
              : "#D4D4D8"
        }
        strokeWidth={piece.isKing ? "2.8" : "2"}
      />
      {/* Inner recessed ring */}
      <circle
        cx="24"
        cy="24"
        r="14"
        fill="none"
        stroke={
          piece.isKing
            ? "#F59E0B"
            : isWhite
              ? "#D4D4D4"
              : "#525252"
        }
        strokeWidth="1.4"
        strokeOpacity={piece.isKing ? "0.85" : "0.7"}
      />
      {/* Gold Crown Emblem for King (දාම් / රජා) */}
      {piece.isKing && (
        <path
          d="M15 29l2-10 4.5 4.5L24 17l2.5 6.5L31 19l2 10H15z"
          fill="#F59E0B"
          stroke={isWhite ? "#141414" : "#000000"}
          strokeWidth="1"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export function DaamBoard({
  board,
  boardSize,
  flipped = false,
  selectedSquare,
  chainSquare,
  forcedPieceKeys,
  legalTargets,
  captureTargetKeys,
  lastMove,
  disabled = false,
  onSquareClick,
}: DaamBoardProps) {
  const indices = Array.from({ length: boardSize }, (_, i) => i);
  const rows = flipped ? [...indices].reverse() : indices;
  const cols = flipped ? [...indices].reverse() : indices;

  const selectedKey = selectedSquare ? coordKey(selectedSquare) : null;
  const chainKey = chainSquare ? coordKey(chainSquare) : null;
  const lastFromKey = lastMove ? coordKey(lastMove.from) : null;
  const lastToKey = lastMove ? coordKey(lastMove.to) : null;

  return (
    <div className="relative w-full aspect-square rounded-xl border border-[#2A2A2A] bg-[#141414] overflow-hidden select-none">
      <div
        className="grid w-full h-full"
        style={{
          gridTemplateColumns: `repeat(${boardSize}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${boardSize}, minmax(0, 1fr))`,
        }}
      >
        {rows.map((r) =>
          cols.map((c) => {
            const key = `${r},${c}`;
            const isPlayableDark = (r + c) % 2 === 1;
            const piece = board[r]?.[c] ?? null;
            const isSelected = selectedKey === key;
            const isChainLocked = chainKey === key;
            const isForced = forcedPieceKeys.has(key);
            const isTarget = legalTargets.has(key);
            const isCaptureTarget = captureTargetKeys.has(key);
            const isLast = lastFromKey === key || lastToKey === key;

            return (
              <button
                key={key}
                type="button"
                disabled={disabled || !isPlayableDark}
                onClick={() => onSquareClick({ row: r, col: c })}
                aria-label={`Row ${boardSize - r} Col ${c + 1}${piece ? ` ${piece.color === "w" ? "white" : "black"}${piece.isKing ? " king" : ""}` : ""}`}
                className={cn(
                  "relative flex items-center justify-center transition-colors focus:outline-none",
                  isPlayableDark
                    ? "bg-[#141414]"
                    : boardSize === 12
                      ? "bg-[#2F2F2F]"
                      : "bg-[#262626]",
                  isPlayableDark && !disabled && "cursor-pointer",
                  isLast && isPlayableDark && "bg-[#F59E0B]/15",
                  isSelected && "ring-2 ring-inset ring-[#F59E0B]",
                  isChainLocked && "ring-2 ring-inset ring-[#F59E0B] bg-[#F59E0B]/20",
                  !isSelected && isForced && "ring-2 ring-inset ring-[#EF4444]/85"
                )}
              >
                {/* Legal Move Target Dot / Capture Ring */}
                {isTarget && !piece && (
                  <span
                    className={cn(
                      "pointer-events-none rounded-full",
                      isCaptureTarget
                        ? boardSize === 12
                          ? "h-2.5 w-2.5 border-2 border-[#EF4444] bg-[#F59E0B]/90"
                          : "h-3.5 w-3.5 border-2 border-[#EF4444] bg-[#F59E0B]/85"
                        : boardSize === 12
                          ? "h-1.5 w-1.5 bg-[#F59E0B]/90"
                          : boardSize === 10
                            ? "h-2 w-2 bg-[#F59E0B]/85"
                            : "h-2.5 w-2.5 bg-[#F59E0B]/85"
                    )}
                  />
                )}

                {/* Animated Daam Piece */}
                {piece && (
                  <motion.div
                    layoutId={piece.id}
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="w-full h-full flex items-center justify-center pointer-events-none"
                  >
                    <DaamDiscSvg piece={piece} />
                  </motion.div>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
