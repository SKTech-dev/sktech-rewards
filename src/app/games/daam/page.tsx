"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BoardShell } from "@/components/board-table/BoardShell";
import { DaamBoard } from "@/components/board-table/DaamBoard";
import { useLanguage } from "@/components/language-provider";
import {
  applyDaamMove,
  coordKey,
  countDaamPieces,
  type DaamBoardSize,
  type DaamCoord,
  type DaamGameState,
  type DaamMove,
  getDaamBotMove,
  getDaamLegalMoves,
  initDaamGame,
  undoDaamMove,
} from "@/lib/board-engine/games/daam";
import {
  playCapture,
  playCheck,
  playGameOver,
  playPieceMove,
} from "@/lib/board-engine/sound";
import type { BoardGameMode, Difficulty } from "@/lib/board-engine/types";
import {
  hapticSnap,
  hapticTap,
  hapticTrump,
  hapticWin,
} from "@/lib/card-engine/haptics";
import { isSoundMuted, toggleSoundMuted } from "@/lib/card-engine/sound";
import { cn } from "@/lib/utils";

function PlayerCountBar({
  label,
  remaining,
  captured,
  isActive,
}: {
  label: string;
  remaining: number;
  captured: number;
  isActive: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#2A2A2A] bg-[#141414] px-3 py-1.5 flex items-center justify-between gap-2 text-xs">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "h-2 w-2 rounded-full",
            isActive ? "bg-[#F59E0B]" : "bg-[#2A2A2A]"
          )}
        />
        <span className="font-medium text-white">{label}</span>
      </div>
      <div className="flex items-center gap-3 text-[11px] tabular-nums">
        <span className="text-neutral-400">
          Left: <strong className="text-white">{remaining}</strong>
        </span>
        <span className="text-neutral-400">
          Captured: <strong className="text-[#F59E0B]">{captured}</strong>
        </span>
      </div>
    </div>
  );
}

export default function DaamGamePage() {
  const { lang } = useLanguage();
  const isSi = lang === "si";

  const [boardSize, setBoardSize] = useState<DaamBoardSize>(8);
  const [mandatoryCapture, setMandatoryCapture] = useState(true);
  const [state, setState] = useState<DaamGameState>(() =>
    initDaamGame({ boardSize: 8, mandatoryCapture: true })
  );
  const [mode, setMode] = useState<BoardGameMode>("ai");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [flipped, setFlipped] = useState(false);
  const [selectedSquare, setSelectedSquare] = useState<DaamCoord | null>(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMuted(isSoundMuted());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const isGameOver = state.status === "checkmate" || state.status === "draw";
  const isAiTurn = mode === "ai" && state.turn === "b" && !isGameOver;

  // During a multi-jump chain, lock active selection onto chainSquare automatically
  const effectiveSelected = state.chainSquare ?? selectedSquare;

  const commitMove = useCallback(
    (current: DaamGameState, move: DaamMove) => {
      const res = applyDaamMove(current, move);
      if (!res.ok) return;

      setState(res.state);
      setSelectedSquare(res.state.chainSquare);

      if (res.isGameOver) {
        const won = res.winner === "w";
        playGameOver(won);
        if (won) hapticWin();
        else hapticTrump();
      } else if (res.isPromotion) {
        playCheck();
        hapticTrump();
      } else if (res.captured) {
        playCapture();
        hapticSnap();
      } else {
        playPieceMove();
        hapticTap();
      }
    },
    []
  );

  // Run AI move asynchronously (including multi-jump chain continuations!)
  useEffect(() => {
    if (!isAiTurn) return;
    const delay = state.chainSquare ? 340 : difficulty === "hard" ? 200 : 300;
    const timer = window.setTimeout(() => {
      const botMove = getDaamBotMove(state, difficulty);
      if (botMove) {
        commitMove(state, botMove);
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [isAiTurn, state, difficulty, commitMove]);

  const allLegalMoves = useMemo(
    () => (isAiTurn || isGameOver ? [] : getDaamLegalMoves(state)),
    [state, isAiTurn, isGameOver]
  );

  const forcedPieceKeys = useMemo(() => {
    const keys = new Set<string>();
    const hasCapture = allLegalMoves.some((m) => m.captured !== null);
    if (!hasCapture) return keys;
    if (state.mandatoryCapture || state.chainSquare) {
      for (const m of allLegalMoves) {
        if (m.captured) keys.add(coordKey(m.from));
      }
    }
    return keys;
  }, [allLegalMoves, state.mandatoryCapture, state.chainSquare]);

  const { legalTargets, captureTargetKeys } = useMemo(() => {
    const targets = new Set<string>();
    const caps = new Set<string>();
    if (!effectiveSelected) return { legalTargets: targets, captureTargetKeys: caps };
    for (const m of allLegalMoves) {
      if (
        m.from.row === effectiveSelected.row &&
        m.from.col === effectiveSelected.col
      ) {
        const k = coordKey(m.to);
        targets.add(k);
        if (m.captured) caps.add(k);
      }
    }
    return { legalTargets: targets, captureTargetKeys: caps };
  }, [allLegalMoves, effectiveSelected]);

  function handleSquareClick(coord: DaamCoord) {
    if (isAiTurn || isGameOver) return;

    // If clicking a legal target square from selected/chained piece -> execute move
    if (effectiveSelected) {
      const matchingMove = allLegalMoves.find(
        (m) =>
          m.from.row === effectiveSelected.row &&
          m.from.col === effectiveSelected.col &&
          m.to.row === coord.row &&
          m.to.col === coord.col
      );
      if (matchingMove) {
        commitMove(state, matchingMove);
        return;
      }
    }

    // Cannot deselect during a forced multi-jump chain
    if (state.chainSquare) return;

    const clickedPiece = state.board[coord.row]?.[coord.col];
    if (clickedPiece && clickedPiece.color === state.turn) {
      const pieceHasMoves = allLegalMoves.some(
        (m) => m.from.row === coord.row && m.from.col === coord.col
      );
      if (pieceHasMoves) {
        hapticTap();
        setSelectedSquare(coord);
        return;
      }
    }

    setSelectedSquare(null);
  }

  function handleBoardSizeChange(nextSize: DaamBoardSize) {
    if (nextSize === boardSize) return;
    setBoardSize(nextSize);
    setSelectedSquare(null);
    setState(
      initDaamGame({ boardSize: nextSize, mandatoryCapture })
    );
  }

  function handleToggleMandatoryCapture() {
    const nextVal = !mandatoryCapture;
    setMandatoryCapture(nextVal);
    setSelectedSquare(null);
    setState((prev) => ({ ...prev, mandatoryCapture: nextVal }));
  }

  function handleUndo() {
    if (isAiTurn || state.undoStack.length === 0) return;
    hapticTap();
    setSelectedSquare(null);
    if (mode === "ai" && state.undoStack.length >= 2 && state.turn === "w" && !state.chainSquare) {
      // Step back until it's White's turn again
      setState((prev) => {
        let curr = undoDaamMove(prev);
        while (curr.undoStack.length > 0 && curr.turn === "b") {
          curr = undoDaamMove(curr);
        }
        return curr;
      });
    } else {
      setState((prev) => undoDaamMove(prev));
    }
  }

  function handleRestart() {
    hapticTap();
    setSelectedSquare(null);
    setState(initDaamGame({ boardSize, mandatoryCapture }));
  }

  function handleModeChange(nextMode: BoardGameMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setSelectedSquare(null);
    setState(initDaamGame({ boardSize, mandatoryCapture }));
  }

  const counts = useMemo(() => countDaamPieces(state.board), [state.board]);

  const { statusLabel, statusTone } = useMemo<{
    statusLabel: string;
    statusTone: "default" | "gold" | "emerald" | "error";
  }>(() => {
    if (state.status === "checkmate") {
      const whiteWon = state.winner === "w";
      return {
        statusLabel: whiteWon
          ? isSi
            ? "ජයග්‍රහණය! සුදු පිල ජයගත්තා!"
            : "Victory! White Wins!"
          : isSi
            ? "කළු පිල ජයගත්තා!"
            : "Black Wins!",
        statusTone: whiteWon ? "emerald" : "error",
      };
    }
    if (state.status === "draw") {
      return {
        statusLabel: isSi ? "තරඟය සමයි (Draw)" : "Draw (40-Move Rule)",
        statusTone: "gold",
      };
    }
    if (isAiTurn) {
      return {
        statusLabel: isSi
          ? `AI (${difficulty}) කල්පනා කරමින්...`
          : `AI (${difficulty}) thinking...`,
        statusTone: "gold",
      };
    }
    if (state.chainSquare) {
      return {
        statusLabel: isSi
          ? "දිගටම කපන්න! (Multi-Jump)"
          : "Continue Multi-Jump Capture!",
        statusTone: "gold",
      };
    }
    if (forcedPieceKeys.size > 0) {
      return {
        statusLabel: isSi
          ? "අනිවාර්ය කැපීමක් තිබේ!"
          : "Forced Capture Available!",
        statusTone: "error",
      };
    }
    return {
      statusLabel:
        state.turn === "w"
          ? isSi
            ? "සුදු පිලේ වාරය"
            : "White to Move"
          : isSi
            ? "කළු පිලේ වාරය"
            : "Black to Move",
      statusTone: "default",
    };
  }, [
    state.status,
    state.winner,
    state.chainSquare,
    state.turn,
    isAiTurn,
    difficulty,
    forcedPieceKeys.size,
    isSi,
  ]);

  const blackLabel =
    mode === "ai"
      ? `AI (${difficulty})`
      : isSi
        ? "කළු පිල"
        : "Black";
  const whiteLabel =
    mode === "ai"
      ? isSi
        ? "ඔබ (සුදු)"
        : "You (White)"
      : isSi
        ? "සුදු පිල"
        : "White";

  const topIsBlack = !flipped;

  return (
    <BoardShell
      gameId="daam"
      gameTitle={isSi ? "දාම් (Daam)" : "Daam (Checkers)"}
      statusLabel={statusLabel}
      statusTone={statusTone}
      mode={mode}
      onModeChange={handleModeChange}
      difficulty={difficulty}
      onDifficultyChange={setDifficulty}
      muted={muted}
      onToggleMute={() => setMuted(toggleSoundMuted())}
      canUndo={!isAiTurn && state.undoStack.length > 0}
      onUndo={handleUndo}
      onFlipBoard={() => setFlipped((f) => !f)}
      onRestart={handleRestart}
      moveHistory={state.history}
      topBarSlot={
        <div className="space-y-2">
          {/* Daam Variant & Mandatory Capture Bar */}
          <div className="rounded-xl border border-[#2A2A2A] bg-[#141414] px-3 py-2 flex items-center justify-between gap-2 flex-wrap">
            <div className="inline-flex rounded-lg border border-[#2A2A2A] bg-black p-0.5">
              {([8, 10] as DaamBoardSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleBoardSizeChange(sz)}
                  className={cn(
                    "h-6 px-2.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer",
                    boardSize === sz
                      ? "bg-white text-black font-semibold"
                      : "text-neutral-400 hover:text-white"
                  )}
                >
                  {sz === 8
                    ? isSi
                      ? "8×8 සම්මත"
                      : "8×8 Classic"
                    : isSi
                      ? "10×10 දාම්"
                      : "10×10 Flying King"}
                </button>
              ))}
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={mandatoryCapture}
              onClick={handleToggleMandatoryCapture}
              className="inline-flex items-center gap-1.5 text-[11px] text-neutral-300 cursor-pointer"
            >
              <span>{isSi ? "අනිවාර්ය කැපීම" : "Forced Capture"}</span>
              <span
                className={cn(
                  "inline-flex h-5 w-9 items-center rounded-full border transition-colors p-0.5",
                  mandatoryCapture
                    ? "bg-[#F59E0B] border-[#F59E0B] justify-end"
                    : "bg-black border-[#2A2A2A] justify-start"
                )}
              >
                <span
                  className={cn(
                    "h-3.5 w-3.5 rounded-full",
                    mandatoryCapture ? "bg-black" : "bg-neutral-400"
                  )}
                />
              </span>
            </button>
          </div>

          <PlayerCountBar
            label={topIsBlack ? blackLabel : whiteLabel}
            remaining={topIsBlack ? counts.b : counts.w}
            captured={topIsBlack ? state.capturedByBlack : state.capturedByWhite}
            isActive={state.turn === (topIsBlack ? "b" : "w") && !isGameOver}
          />
        </div>
      }
      bottomBarSlot={
        <PlayerCountBar
          label={topIsBlack ? whiteLabel : blackLabel}
          remaining={topIsBlack ? counts.w : counts.b}
          captured={topIsBlack ? state.capturedByWhite : state.capturedByBlack}
          isActive={state.turn === (topIsBlack ? "w" : "b") && !isGameOver}
        />
      }
    >
      <DaamBoard
        board={state.board}
        boardSize={state.boardSize}
        flipped={flipped}
        selectedSquare={effectiveSelected}
        chainSquare={state.chainSquare}
        forcedPieceKeys={forcedPieceKeys}
        legalTargets={legalTargets}
        captureTargetKeys={captureTargetKeys}
        lastMove={state.lastMove}
        disabled={isAiTurn || isGameOver}
        onSquareClick={handleSquareClick}
      />
    </BoardShell>
  );
}
