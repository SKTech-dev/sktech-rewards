"use client";

import type React from "react";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpDown,
  Bot,
  HelpCircle,
  RotateCcw,
  Undo2,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { HowToPlaySheet } from "@/components/games/rules/HowToPlaySheet";
import { useLanguage } from "@/components/language-provider";
import type { BoardGameMode, Difficulty } from "@/lib/board-engine/types";
import { cn } from "@/lib/utils";

interface BoardShellProps {
  gameId: string;
  gameTitle: string;
  statusLabel: string;
  statusTone?: "default" | "gold" | "emerald" | "error";
  mode: BoardGameMode;
  onModeChange: (mode: BoardGameMode) => void;
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  muted: boolean;
  onToggleMute: () => void;
  canUndo: boolean;
  onUndo: () => void;
  onFlipBoard?: () => void;
  onRestart: () => void;
  topBarSlot?: React.ReactNode;
  bottomBarSlot?: React.ReactNode;
  moveHistory?: readonly string[];
  children: React.ReactNode;
}

export function BoardShell({
  gameId,
  gameTitle,
  statusLabel,
  statusTone = "default",
  mode,
  onModeChange,
  difficulty,
  onDifficultyChange,
  muted,
  onToggleMute,
  canUndo,
  onUndo,
  onFlipBoard,
  onRestart,
  topBarSlot,
  bottomBarSlot,
  moveHistory = [],
  children,
}: BoardShellProps) {
  const { lang } = useLanguage();
  const isSi = lang === "si";
  const [rulesOpen, setRulesOpen] = useState(false);

  const difficulties: { key: Difficulty; labelEn: string; labelSi: string }[] =
    [
      { key: "easy", labelEn: "Easy", labelSi: "පහසු" },
      { key: "medium", labelEn: "Medium", labelSi: "මධ්‍යම" },
      { key: "hard", labelEn: "Hard", labelSi: "දුෂ්කර" },
    ];

  return (
    <div className="space-y-3">
      {/* Top Control & Status Bar */}
      <div className="rounded-xl border border-[#2A2A2A] bg-[#141414] px-3 py-2.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/games/board"
              aria-label="Back to Board Games"
              className="h-7 w-7 rounded-lg border border-[#2A2A2A] bg-black text-white flex items-center justify-center hover:bg-[#1E1E1E] transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
            <span className="text-xs font-semibold tracking-tight text-white truncate">
              {gameTitle}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              aria-label="How to play / Rules"
              className="h-7 w-7 rounded-lg border border-[#2A2A2A] bg-black text-neutral-300 hover:text-[#F59E0B] hover:border-[#F59E0B]/50 flex items-center justify-center transition-colors cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </button>
            {onFlipBoard && (
              <button
                type="button"
                onClick={onFlipBoard}
                aria-label="Flip board"
                className="h-7 w-7 rounded-lg border border-[#2A2A2A] bg-black text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo move"
              className="h-7 w-7 rounded-lg border border-[#2A2A2A] bg-black text-neutral-300 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "Unmute sound" : "Mute sound"}
              className="h-7 w-7 rounded-lg border border-[#2A2A2A] bg-black text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5 text-neutral-500" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-white" />
              )}
            </button>
            <button
              type="button"
              onClick={onRestart}
              aria-label="Restart game"
              className="h-7 w-7 rounded-lg border border-[#2A2A2A] bg-black text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Mode & Difficulty Selector */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex rounded-lg border border-[#2A2A2A] bg-black p-0.5">
            <button
              type="button"
              onClick={() => onModeChange("ai")}
              className={cn(
                "h-6 px-2.5 rounded-md text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer",
                mode === "ai"
                  ? "bg-white text-black font-semibold"
                  : "text-neutral-400 hover:text-white"
              )}
            >
              <Bot className="h-3 w-3" />
              <span>{isSi ? "AI සමඟ" : "vs AI"}</span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange("local")}
              className={cn(
                "h-6 px-2.5 rounded-md text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer",
                mode === "local"
                  ? "bg-white text-black font-semibold"
                  : "text-neutral-400 hover:text-white"
              )}
            >
              <Users className="h-3 w-3" />
              <span>{isSi ? "2P මිතුරෙක්" : "2P Local"}</span>
            </button>
          </div>

          {mode === "ai" && (
            <div className="inline-flex rounded-lg border border-[#2A2A2A] bg-black p-0.5">
              {difficulties.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => onDifficultyChange(d.key)}
                  className={cn(
                    "h-6 px-2 rounded-md text-[11px] font-medium transition-colors cursor-pointer",
                    difficulty === d.key
                      ? "bg-[#F59E0B] text-black font-semibold"
                      : "text-neutral-400 hover:text-white"
                  )}
                >
                  {isSi ? d.labelSi : d.labelEn}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Status Strip */}
        <div
          className={cn(
            "rounded-lg border px-3 py-1.5 text-xs font-medium text-center",
            statusTone === "emerald"
              ? "border-[#10B981]/50 bg-[#10B981]/10 text-[#10B981]"
              : statusTone === "error"
                ? "border-[#EF4444]/50 bg-[#EF4444]/10 text-[#EF4444]"
                : statusTone === "gold"
                  ? "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]"
                  : "border-[#2A2A2A] bg-black text-neutral-200"
          )}
        >
          {statusLabel}
        </div>
      </div>

      {/* Top Captured Pieces / Player Strip */}
      {topBarSlot}

      {/* Main Board Area */}
      {children}

      {/* Bottom Captured Pieces / Player Strip */}
      {bottomBarSlot}

      {/* Compact Recent Move History (SAN) */}
      {moveHistory.length > 0 && (
        <div className="rounded-xl border border-[#2A2A2A] bg-[#141414] px-3 py-2">
          <p className="text-[10px] uppercase tracking-wider text-neutral-500 mb-1">
            {isSi ? "මෑත ගමන්" : "Moves"} ({moveHistory.length})
          </p>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-[11px] font-mono text-neutral-300">
            {moveHistory.slice(-12).map((san, idx) => {
              const globalIdx =
                Math.max(0, moveHistory.length - 12) + idx;
              const moveNum = Math.floor(globalIdx / 2) + 1;
              const isWhiteMove = globalIdx % 2 === 0;
              return (
                <span
                  key={`${globalIdx}-${san}`}
                  className="rounded border border-[#2A2A2A] bg-black px-1.5 py-0.5 shrink-0"
                >
                  {isWhiteMove ? `${moveNum}.` : ""}
                  {san}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Mid-Game Rules Sheet */}
      <HowToPlaySheet
        gameId={gameId}
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
      />
    </div>
  );
}
