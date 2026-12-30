"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Chess, type PieceSymbol, type Square } from "chess.js";
import { BoardShell } from "@/components/board-table/BoardShell";
import {
  ChessBoard,
  ChessPieceSvg,
} from "@/components/board-table/ChessBoard";
import { useLanguage } from "@/components/language-provider";
import {
  chessPlugin,
  type ChessGameState,
  type ChessMoveInput,
  getChessLegalMoves,
  isChessPromotionMove,
  type PromotionPiece,
} from "@/lib/board-engine/games/chess";
import {
  playCapture,
  playCastle,
  playCheck,
  playGameOver,
  playPieceMove,
} from "@/lib/board-engine/sound";
import type {
  BoardGameMode,
  Difficulty,
  PlayerColor,
} from "@/lib/board-engine/types";
import {
  hapticSnap,
  hapticTap,
  hapticTrump,
  hapticWin,
} from "@/lib/card-engine/haptics";
import { isSoundMuted, toggleSoundMuted } from "@/lib/card-engine/sound";

function CapturedBar({
  label,
  capturedPieces,
  capturedColor,
  isActiveTurn,
}: {
  label: string;
  capturedPieces: readonly PieceSymbol[];
  capturedColor: PlayerColor;
  isActiveTurn: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#2A2A2A] bg-[#141414] px-3 py-1.5 flex items-center justify-between gap-2 min-h-[34px]">
      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`h-2 w-2 rounded-full ${isActiveTurn ? "bg-[#F59E0B]" : "bg-[#2A2A2A]"}`}
        />
        <span className="text-xs font-medium text-white">{label}</span>
      </div>

      <div className="flex items-center gap-0.5 flex-wrap justify-end">
        {capturedPieces.length === 0 ? (
          <span className="text-[10px] text-neutral-500">—</span>
        ) : (
          capturedPieces.map((piece, idx) => (
            <ChessPieceSvg
              key={`${piece}-${idx}`}
              type={piece}
              color={capturedColor}
              className="w-4 h-4"
            />
          ))
        )}
      </div>
    </div>
  );
}

export default function ChessGamePage() {
  const { lang } = useLanguage();
  const isSi = lang === "si";

  const [state, setState] = useState<ChessGameState>(() =>
    chessPlugin.initGame()
  );
  const [mode, setMode] = useState<BoardGameMode>("ai");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [flipped, setFlipped] = useState(false);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
    color: PlayerColor;
  } | null>(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMuted(isSoundMuted());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const isGameOver =
    state.status === "checkmate" ||
    state.status === "stalemate" ||
    state.status === "draw";

  const isAiTurn = mode === "ai" && state.turn === "b" && !isGameOver;

  const commitMove = useCallback((current: ChessGameState, move: ChessMoveInput) => {
    const result = chessPlugin.applyMove(current, move);
    if (!result.ok) return;

    setState(result.state);
    setSelectedSquare(null);
    setPendingPromotion(null);

    if (result.isGameOver) {
      const won = result.winner === "w";
      playGameOver(won);
      if (won) hapticWin();
      else hapticTrump();
    } else if (result.isCheck) {
      playCheck();
      hapticTrump();
    } else if (result.isCastle) {
      playCastle();
      hapticSnap();
    } else if (result.captured) {
      playCapture();
      hapticSnap();
    } else {
      playPieceMove();
      hapticTap();
    }
  }, []);

  // Run AI move asynchronously so mobile UI paints the user's move at 60fps first
  useEffect(() => {
    if (!isAiTurn) return;
    const delay = difficulty === "hard" ? 180 : 280;
    const timer = window.setTimeout(() => {
      const botMove = chessPlugin.getBotMove(state, difficulty);
      if (botMove) {
        commitMove(state, botMove);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isAiTurn, state, difficulty, commitMove]);

  const legalTargets = useMemo(() => {
    if (!selectedSquare || isAiTurn || isGameOver) return new Set<Square>();
    const moves = getChessLegalMoves(state, selectedSquare);
    return new Set(moves.map((m) => m.to));
  }, [state, selectedSquare, isAiTurn, isGameOver]);

  function handleSquareClick(square: Square) {
    if (isAiTurn || isGameOver || pendingPromotion) return;

    // Clicking a legal target square from selected piece -> attempt move
    if (selectedSquare && legalTargets.has(square)) {
      if (isChessPromotionMove(state, selectedSquare, square)) {
        setPendingPromotion({
          from: selectedSquare,
          to: square,
          color: state.turn,
        });
        return;
      }
      commitMove(state, { from: selectedSquare, to: square });
      return;
    }

    // Deselect if tapping the same square
    if (selectedSquare === square) {
      setSelectedSquare(null);
      return;
    }

    // Otherwise check if square holds a piece belonging to active turn
    const chess = new Chess(state.fen);
    const piece = chess.get(square);
    if (piece && piece.color === state.turn) {
      hapticTap();
      setSelectedSquare(square);
    } else {
      setSelectedSquare(null);
    }
  }

  function handleSelectPromotion(piece: PromotionPiece) {
    if (!pendingPromotion) return;
    commitMove(state, {
      from: pendingPromotion.from,
      to: pendingPromotion.to,
      promotion: piece,
    });
  }

  function handleUndo() {
    if (isAiTurn || state.fenHistory.length <= 1) return;
    hapticTap();
    setSelectedSquare(null);
    setPendingPromotion(null);
    if (mode === "ai" && state.fenHistory.length >= 3 && state.turn === "w") {
      // Undo both AI's reply and player's last move
      setState((prev) => chessPlugin.undoMove(chessPlugin.undoMove(prev)));
    } else {
      setState((prev) => chessPlugin.undoMove(prev));
    }
  }

  function handleRestart() {
    hapticTap();
    setSelectedSquare(null);
    setPendingPromotion(null);
    setState(chessPlugin.initGame());
  }

  function handleModeChange(nextMode: BoardGameMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setSelectedSquare(null);
    setPendingPromotion(null);
    setState(chessPlugin.initGame());
  }

  function handleDifficultyChange(nextDiff: Difficulty) {
    setDifficulty(nextDiff);
  }

  const { statusLabel, statusTone } = useMemo<{
    statusLabel: string;
    statusTone: "default" | "gold" | "emerald" | "error";
  }>(() => {
    if (state.status === "checkmate") {
      const whiteWon = state.winner === "w";
      return {
        statusLabel: whiteWon
          ? isSi
            ? "Checkmate! සුදු පිල ජයගත්තා!"
            : "Checkmate! White Wins!"
          : isSi
            ? "Checkmate! කළු පිල ජයගත්තා!"
            : "Checkmate! Black Wins!",
        statusTone: whiteWon ? "emerald" : "error",
      };
    }
    if (state.status === "stalemate" || state.status === "draw") {
      return {
        statusLabel: isSi
          ? "තරඟය සමයි (Draw / Stalemate)"
          : state.status === "stalemate"
            ? "Draw — Stalemate"
            : "Draw",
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
    if (state.status === "check") {
      return {
        statusLabel:
          state.turn === "w"
            ? isSi
              ? "Check! සුදු රජු ආරක්ෂා කරන්න"
              : "Check! White to Move"
            : isSi
              ? "Check! කළු රජු ආරක්ෂා කරන්න"
              : "Check! Black to Move",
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
  }, [state.status, state.winner, state.turn, isAiTurn, difficulty, isSi]);

  const blackLabel =
    mode === "ai"
      ? isSi
        ? `AI (${difficulty})`
        : `AI (${difficulty})`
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
      gameId="chess"
      gameTitle={isSi ? "චෙස් (Chess)" : "Chess"}
      statusLabel={statusLabel}
      statusTone={statusTone}
      mode={mode}
      onModeChange={handleModeChange}
      difficulty={difficulty}
      onDifficultyChange={handleDifficultyChange}
      muted={muted}
      onToggleMute={() => setMuted(toggleSoundMuted())}
      canUndo={!isAiTurn && state.fenHistory.length > 1}
      onUndo={handleUndo}
      onFlipBoard={() => setFlipped((f) => !f)}
      onRestart={handleRestart}
      moveHistory={state.history}
      topBarSlot={
        <CapturedBar
          label={topIsBlack ? blackLabel : whiteLabel}
          capturedPieces={
            topIsBlack ? state.capturedByBlack : state.capturedByWhite
          }
          capturedColor={topIsBlack ? "w" : "b"}
          isActiveTurn={state.turn === (topIsBlack ? "b" : "w") && !isGameOver}
        />
      }
      bottomBarSlot={
        <CapturedBar
          label={topIsBlack ? whiteLabel : blackLabel}
          capturedPieces={
            topIsBlack ? state.capturedByWhite : state.capturedByBlack
          }
          capturedColor={topIsBlack ? "b" : "w"}
          isActiveTurn={state.turn === (topIsBlack ? "w" : "b") && !isGameOver}
        />
      }
    >
      <ChessBoard
        fen={state.fen}
        flipped={flipped}
        selectedSquare={selectedSquare}
        legalTargets={legalTargets}
        lastMove={state.lastMove}
        kingInCheckSquare={state.kingInCheckSquare}
        disabled={isAiTurn || isGameOver}
        pendingPromotion={pendingPromotion}
        onSquareClick={handleSquareClick}
        onSelectPromotion={handleSelectPromotion}
        onCancelPromotion={() => setPendingPromotion(null)}
      />
    </BoardShell>
  );
}
