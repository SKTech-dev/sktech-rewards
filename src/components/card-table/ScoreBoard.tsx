"use client";

import Link from "next/link";
import {
  ArrowLeft,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface SoloPlayerScore {
  seat: number;
  name: string;
  cards: number;
  safe: boolean;
  isMe?: boolean;
}

interface ScoreBoardProps {
  gameTitle: string;
  team0Label?: string;
  team1Label?: string;
  team0Score?: number;
  team1Score?: number;
  targetScore?: number;
  soloPlayers?: readonly SoloPlayerScore[];
  discardedCount?: number;
  roundNumber: number;
  tricksWon?: [number, number];
  carryOverTokens?: number;
  muted: boolean;
  onToggleMute: () => void;
  paused?: boolean;
  onTogglePause?: () => void;
  onOpenHelp?: () => void;
  onRestart: () => void;
  backHref?: string;
}

export function ScoreBoard({
  gameTitle,
  team0Label = "You",
  team1Label = "Opponents",
  team0Score = 0,
  team1Score = 0,
  targetScore = 10,
  soloPlayers,
  discardedCount,
  roundNumber,
  tricksWon,
  carryOverTokens = 0,
  muted,
  onToggleMute,
  paused = false,
  onTogglePause,
  onOpenHelp,
  onRestart,
  backHref = "/games/cards",
}: ScoreBoardProps) {
  return (
    <div className="w-full rounded-xl border border-[#2A2A2A] bg-[#141414] px-3 py-2.5 space-y-2">
      {/* Top Action Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href={backHref}
            aria-label="Back to Games"
            className="h-7 w-7 rounded-lg border border-[#2A2A2A] bg-black text-white flex items-center justify-center hover:bg-[#1E1E1E] transition-colors shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
          <span className="text-xs font-semibold tracking-tight text-white truncate">
            {gameTitle}
          </span>
          <span className="rounded-full border border-[#2A2A2A] bg-black px-2 py-0.5 text-[10px] font-medium text-neutral-300 tabular-nums shrink-0">
            R{roundNumber}
          </span>
          {carryOverTokens > 0 && (
            <span className="rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2 py-0.5 text-[10px] font-semibold text-[#F59E0B] tabular-nums shrink-0">
              +{carryOverTokens} Stake
            </span>
          )}
          {discardedCount !== undefined && (
            <span className="rounded-full border border-[#2A2A2A] bg-black px-2 py-0.5 text-[10px] font-medium text-neutral-400 tabular-nums shrink-0">
              Out: {discardedCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenHelp && (
            <button
              type="button"
              onClick={onOpenHelp}
              aria-label="How to play / Rules"
              className="h-7 w-7 rounded-lg border border-[#2A2A2A] bg-black text-neutral-300 hover:text-[#F59E0B] hover:border-[#F59E0B]/50 flex items-center justify-center transition-colors cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </button>
          )}
          {onTogglePause && (
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={paused ? "Resume game" : "Pause game"}
              className={cn(
                "h-7 w-7 rounded-lg border bg-black flex items-center justify-center transition-colors cursor-pointer",
                paused
                  ? "border-[#F59E0B] text-[#F59E0B]"
                  : "border-[#2A2A2A] text-neutral-300 hover:text-white"
              )}
            >
              {paused ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>
          )}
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
            aria-label="Restart match"
            className="h-7 w-7 rounded-lg border border-[#2A2A2A] bg-black text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Solo 4-Player Status Strip OR Team Score Pills */}
      {soloPlayers && soloPlayers.length > 0 ? (
        <div className="grid grid-cols-4 gap-1.5">
          {soloPlayers.map((p) => (
            <div
              key={p.seat}
              className={cn(
                "rounded-lg border bg-black px-2 py-1.5 flex flex-col items-center justify-center text-center",
                p.safe
                  ? "border-[#10B981]/50"
                  : p.isMe
                    ? "border-neutral-600"
                    : "border-[#2A2A2A]"
              )}
            >
              <span className="text-[10px] text-neutral-400 truncate max-w-full">
                {p.name}
              </span>
              {p.safe ? (
                <span className="text-[10px] font-semibold text-[#10B981]">
                  Safe
                </span>
              ) : (
                <span className="text-xs font-bold text-white tabular-nums">
                  {p.cards}
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-[#2A2A2A] bg-black px-2.5 py-1.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-neutral-400 truncate">
                {team0Label}
              </p>
              {tricksWon && (
                <p className="text-[10px] text-neutral-500 tabular-nums">
                  Tricks: {tricksWon[0]}
                </p>
              )}
            </div>
            <span
              className={cn(
                "text-sm font-bold tabular-nums",
                team0Score > team1Score ? "text-[#F59E0B]" : "text-white"
              )}
            >
              {team0Score}
              <span className="text-[10px] font-normal text-neutral-500">
                /{targetScore}
              </span>
            </span>
          </div>

          <div className="rounded-lg border border-[#2A2A2A] bg-black px-2.5 py-1.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-neutral-400 truncate">
                {team1Label}
              </p>
              {tricksWon && (
                <p className="text-[10px] text-neutral-500 tabular-nums">
                  Tricks: {tricksWon[1]}
                </p>
              )}
            </div>
            <span
              className={cn(
                "text-sm font-bold tabular-nums",
                team1Score > team0Score ? "text-[#F59E0B]" : "text-white"
              )}
            >
              {team1Score}
              <span className="text-[10px] font-normal text-neutral-500">
                /{targetScore}
              </span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
