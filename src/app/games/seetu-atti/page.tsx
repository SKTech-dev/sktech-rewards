"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Crown,
  Pause,
  Play,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { CardTable } from "@/components/card-table/CardTable";
import { ScoreBoard, type SoloPlayerScore } from "@/components/card-table/ScoreBoard";
import { HowToPlaySheet } from "@/components/games/rules/HowToPlaySheet";
import { useLanguage } from "@/components/language-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  seetuAttiPlugin,
  type SeetuLastRoundEvent,
  type SeetuMove,
  type SeetuState,
} from "@/lib/card-engine/games/seetu-atti";
import {
  hapticSnap,
  hapticTap,
  hapticTrump,
  hapticWin,
} from "@/lib/card-engine/haptics";
import {
  isSoundMuted,
  playDeal,
  playSnap,
  playTrumpCut,
  playWin,
  toggleSoundMuted,
} from "@/lib/card-engine/sound";
import type { Card, MatchResult, Seat } from "@/lib/card-engine/types";
import { cn } from "@/lib/utils";

const SAVED_SEETU_KEY = "sktech-seetu-saved-match-v1";

function createMatchSeed(): string {
  return `seetu-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function loadSavedSeetuState(): SeetuState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SAVED_SEETU_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SeetuState;
    if (
      parsed &&
      parsed.gameId === "seetu-atti" &&
      parsed.phase !== "match_end" &&
      Array.isArray(parsed.hands) &&
      parsed.hands.length === 4
    ) {
      return parsed;
    }
  } catch {
    // Ignore corrupted storage
  }
  return null;
}

function saveSeetuState(state: SeetuState): void {
  if (typeof window === "undefined") return;
  try {
    if (state.phase === "match_end") {
      window.localStorage.removeItem(SAVED_SEETU_KEY);
    } else {
      window.localStorage.setItem(SAVED_SEETU_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage errors
  }
}

function clearSavedSeetuState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SAVED_SEETU_KEY);
  } catch {
    // Ignore storage errors
  }
}

export default function SeetuAttiPage() {
  const { lang } = useLanguage();
  const isSi = lang === "si";

  const [state, setState] = useState<SeetuState>(() =>
    seetuAttiPlugin.initMatch("seetu-initial-seed")
  );
  const [hydrated, setHydrated] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [displayEvent, setDisplayEvent] = useState<SeetuLastRoundEvent | null>(
    null
  );
  const [lastMatchResult, setLastMatchResult] = useState<MatchResult | null>(
    null
  );

  const matchCompletedRef = useRef(false);

  useEffect(() => {
    const saved = loadSavedSeetuState();
    const timer = window.setTimeout(() => {
      setMuted(isSoundMuted());
      if (saved) {
        setState(saved);
        setPaused(true);
      } else {
        setState(seetuAttiPlugin.initMatch(createMatchSeed()));
        playDeal();
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveSeetuState(state);
  }, [state, hydrated]);

  const onMatchComplete = useCallback((result: MatchResult) => {
    setLastMatchResult(result);
    if (result.winnerTeam === 0) {
      playWin();
      hapticWin();
    }
  }, []);

  useEffect(() => {
    if (state.phase === "match_end" && !matchCompletedRef.current) {
      matchCompletedRef.current = true;
      const userSafe = state.loserSeat !== 0;
      const timer = window.setTimeout(() => {
        onMatchComplete({
          gameId: seetuAttiPlugin.id,
          seed: state.seed,
          winnerTeam: userSafe ? 0 : 1,
          scores: [userSafe ? 1 : 0, userSafe ? 0 : 1],
          roundsPlayed: state.roundNumber,
          completedAt: new Date().toISOString(),
        });
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [
    state.phase,
    state.loserSeat,
    state.seed,
    state.roundNumber,
    onMatchComplete,
  ]);

  const applyAndAnimateMove = useCallback(
    (current: SeetuState, move: SeetuMove) => {
      const next = seetuAttiPlugin.applyMove(current, move);
      const roundResolved =
        next.currentTrick.length === 0 &&
        next.lastEvent !== null &&
        next.lastEvent !== current.lastEvent;

      if (roundResolved && next.lastEvent) {
        if (next.lastEvent.type === "cut") {
          playTrumpCut();
          hapticTrump();
        } else {
          playSnap();
          hapticSnap();
        }
        setDisplayEvent(next.lastEvent);
        setState(next);
      } else {
        playSnap();
        hapticSnap();
        setState(next);
      }
    },
    []
  );

  // Brief visual pause when a round resolves (slightly longer on CUT so punishment is unmistakable)
  useEffect(() => {
    if (!displayEvent || paused) return;
    const ms = displayEvent.type === "cut" ? 1350 : 850;
    const timer = window.setTimeout(() => {
      setDisplayEvent(null);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [displayEvent, paused]);

  // Bot turn runner (Seats 1, 2, 3)
  useEffect(() => {
    if (!hydrated || paused || rulesOpen || displayEvent) return;
    if (state.phase !== "playing") return;
    if (state.activeSeat === 0) return;

    const timer = window.setTimeout(() => {
      const botMove = seetuAttiPlugin.getBotMove(state, state.activeSeat);
      applyAndAnimateMove(state, botMove);
    }, 520);

    return () => window.clearTimeout(timer);
  }, [state, displayEvent, applyAndAnimateMove, paused, rulesOpen, hydrated]);

  const legalMoves = useMemo(
    () =>
      paused || displayEvent || state.activeSeat !== 0
        ? []
        : seetuAttiPlugin.getLegalMoves(state, 0),
    [state, displayEvent, paused]
  );

  const legalCardIds = useMemo(
    () => new Set(legalMoves.map((m) => m.cardId)),
    [legalMoves]
  );

  function handlePlayCard(card: Card) {
    if (paused || displayEvent || state.phase !== "playing" || state.activeSeat !== 0) {
      return;
    }
    if (!legalCardIds.has(card.id)) return;
    applyAndAnimateMove(state, {
      type: "play_card",
      seat: 0,
      cardId: card.id,
    });
  }

  function handleTogglePause() {
    if (state.phase === "match_end") return;
    hapticTap();
    setPaused((prev) => !prev);
  }

  function handleRestart() {
    matchCompletedRef.current = false;
    clearSavedSeetuState();
    setPaused(false);
    setDisplayEvent(null);
    setLastMatchResult(null);
    setState(seetuAttiPlugin.initMatch(createMatchSeed()));
    playDeal();
    hapticTap();
  }

  function handleToggleMute() {
    setMuted(toggleSoundMuted());
  }

  const seatNames: Record<Seat, string> = {
    0: isSi ? "ඔබ" : "You",
    1: isSi ? "කවිඳු" : "East",
    2: isSi ? "නිමල්" : "North",
    3: isSi ? "සඳුන්" : "West",
  };

  const seatsMeta: Record<Seat, { name: string; cardCount: number }> = {
    0: {
      name: state.finishedOrder.includes(0)
        ? `${seatNames[0]} ✓`
        : seatNames[0],
      cardCount: state.hands[0].length,
    },
    1: {
      name: state.finishedOrder.includes(1)
        ? `${seatNames[1]} ✓`
        : seatNames[1],
      cardCount: state.hands[1].length,
    },
    2: {
      name: state.finishedOrder.includes(2)
        ? `${seatNames[2]} ✓`
        : seatNames[2],
      cardCount: state.hands[2].length,
    },
    3: {
      name: state.finishedOrder.includes(3)
        ? `${seatNames[3]} ✓`
        : seatNames[3],
      cardCount: state.hands[3].length,
    },
  };

  const soloPlayers: SoloPlayerScore[] = ([0, 1, 2, 3] as Seat[]).map(
    (seat) => ({
      seat,
      name: seatNames[seat],
      cards: state.hands[seat].length,
      safe: state.finishedOrder.includes(seat),
      isMe: seat === 0,
    })
  );

  const isMyPlayTurn =
    !paused && !displayEvent && state.phase === "playing" && state.activeSeat === 0;
  const userIsSafe = state.finishedOrder.includes(0);

  const statusMessage = useMemo(() => {
    if (paused) {
      return isSi ? "ක්‍රීඩාව නවතා ඇත (සුරැකුණි)" : "Game Paused (Progress Saved)";
    }
    if (displayEvent) {
      const targetName = seatNames[displayEvent.winnerOrPunishedSeat];
      if (displayEvent.type === "cut") {
        return isSi
          ? `CUT! ${targetName} කාඩ් ${displayEvent.pickedUpCount}ක් අතට ගත්තා`
          : `CUT! ${targetName} picked up ${displayEvent.pickedUpCount} cards`;
      }
      return isSi
        ? `කාඩ් ${displayEvent.cards.length}ක් ඉවත් කෙරුණා · ${targetName} ඊළඟ අත`
        : `Pile discarded · ${targetName} leads next`;
    }
    if (state.phase === "match_end") {
      return state.loserSeat !== 0
        ? isSi
          ? "ඔබ ආරක්ෂිතයි (Safe)!"
          : "You Finished Safe!"
        : isSi
          ? "තරඟය අවසන් (බූරුවා)"
          : "Match Over (Booruwa)";
    }
    if (userIsSafe) {
      return isSi
        ? "ඔබ Safe! අනෙක් අය අවසන් කරන තුරු රැඳී සිටින්න..."
        : "You're Safe! Watching remaining players...";
    }
    if (isMyPlayTurn) {
      return state.isFirstMove
        ? isSi
          ? "ඉස්කෝප්ප ආසියා (♠A) දමන්න"
          : "Lead with Ace of Spades (♠A)"
        : isSi
          ? "ඔබේ වාරය — කාඩ්පතක් තෝරන්න"
          : "Your Turn — Play a Card";
    }
    return isSi
      ? `${seatNames[state.activeSeat]} ක්‍රීඩා කරමින්...`
      : `${seatNames[state.activeSeat]} thinking...`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    paused,
    displayEvent,
    state.phase,
    state.activeSeat,
    state.isFirstMove,
    state.loserSeat,
    userIsSafe,
    isMyPlayTurn,
    isSi,
  ]);

  let centerOverlay: React.ReactNode = null;

  if (paused && state.phase !== "match_end") {
    centerOverlay = (
      <div className="w-full max-w-[270px] rounded-2xl border border-[#2A2A2A] bg-[#141414] p-5 space-y-4 text-center">
        <div className="mx-auto h-10 w-10 rounded-full border border-[#F59E0B]/40 bg-black flex items-center justify-center">
          <Pause className="h-4 w-4 text-[#F59E0B]" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-white">
            {isSi ? "ක්‍රීඩාව නවතා ඇත" : "Game Paused"}
          </h2>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {isSi
              ? "ඔබේ සීට්ටු තරඟය ස්වයංක්‍රීයව සුරැකී ඇත."
              : "Your Seetu Atti match is saved automatically. Resume anytime."}
          </p>
        </div>
        <div className="space-y-2">
          <Button
            type="button"
            variant="default"
            size="default"
            className="w-full font-semibold"
            onClick={handleTogglePause}
          >
            <Play className="h-4 w-4" />
            <span>{isSi ? "දිගටම ක්‍රීඩා කරන්න" : "Resume Match"}</span>
          </Button>
          <Link
            href="/games"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "w-full"
            )}
          >
            {isSi ? "සුරැකී පිටවන්න" : "Save & Exit"}
          </Link>
        </div>
      </div>
    );
  } else if (state.phase === "match_end") {
    const weAreSafe = state.loserSeat !== 0;
    const loserName =
      state.loserSeat !== null ? seatNames[state.loserSeat] : "—";

    centerOverlay = (
      <div className="w-full max-w-[290px] rounded-2xl border border-[#2A2A2A] bg-[#141414] p-5 space-y-4 text-center">
        <div className="mx-auto h-11 w-11 rounded-full border border-[#F59E0B]/40 bg-black flex items-center justify-center">
          {weAreSafe ? (
            <Crown className="h-5 w-5 text-[#F59E0B]" />
          ) : (
            <Trophy className="h-5 w-5 text-neutral-400" />
          )}
        </div>

        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white">
            {weAreSafe
              ? isSi
                ? "සුභ පැතුම්! ඔබ Safe"
                : "You Finished Safe!"
              : isSi
                ? "තරඟය අවසන් (බූරුවා)"
                : "Match Over (Booruwa)"}
          </h2>
          <p className="text-xs text-neutral-400">
            {isSi
              ? `අවසානයේ ඉතිරි වූයේ: ${loserName}`
              : `Last player remaining: ${loserName}`}
          </p>
          {lastMatchResult && (
            <p className="text-[10px] font-mono text-neutral-500 pt-1">
              Seed: {lastMatchResult.seed} · {lastMatchResult.roundsPlayed}{" "}
              {isSi ? "වට" : "rounds"}
            </p>
          )}
        </div>

        {/* Finishing Order */}
        <div className="rounded-xl border border-[#2A2A2A] bg-black px-3 py-2 text-left space-y-1">
          {state.finishedOrder.map((seat, idx) => (
            <div
              key={seat}
              className="flex items-center justify-between text-xs"
            >
              <span className="text-neutral-300">
                #{idx + 1} {seatNames[seat]}
              </span>
              <span className="text-[10px] font-semibold text-[#10B981]">
                Safe
              </span>
            </div>
          ))}
          {state.loserSeat !== null && (
            <div className="flex items-center justify-between text-xs border-t border-[#2A2A2A] pt-1">
              <span className="text-neutral-400">
                #4 {seatNames[state.loserSeat]}
              </span>
              <span className="text-[10px] font-semibold text-[#EF4444]">
                Booruwa ({state.hands[state.loserSeat].length})
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Button
            type="button"
            variant="default"
            size="default"
            className="w-full font-semibold"
            onClick={handleRestart}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{isSi ? "නැවත ක්‍රීඩා කරන්න" : "Play Again"}</span>
          </Button>
          <Link
            href="/games"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "w-full"
            )}
          >
            {isSi ? "ක්‍රීඩා මධ්‍යස්ථානයට" : "Back to Games"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Compact Solo ScoreBoard */}
      <ScoreBoard
        gameTitle={isSi ? "සීට්ටු (Seetu)" : "Seetu Atti"}
        soloPlayers={soloPlayers}
        discardedCount={state.discardedCount}
        roundNumber={state.roundNumber}
        muted={muted}
        onToggleMute={handleToggleMute}
        paused={paused}
        onTogglePause={
          state.phase === "match_end" ? undefined : handleTogglePause
        }
        onOpenHelp={() => setRulesOpen(true)}
        onRestart={handleRestart}
      />

      {/* Animated CUT! Punishment Banner */}
      <AnimatePresence>
        {displayEvent && displayEvent.type === "cut" && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            role="status"
            className="rounded-xl border border-[#F59E0B] bg-[#141414] px-3.5 py-2.5 flex items-center justify-center gap-2 text-xs font-semibold text-[#F59E0B]"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              {isSi
                ? `CUT! ${seatNames[displayEvent.winnerOrPunishedSeat]} මැද කාඩ් ${displayEvent.pickedUpCount}ම අතට ගත්තා!`
                : `CUT! ${seatNames[displayEvent.winnerOrPunishedSeat]} picked up all ${displayEvent.pickedUpCount} cards!`}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Safe Badge Banner when You finish early */}
      {userIsSafe && state.phase !== "match_end" && (
        <div className="rounded-xl border border-[#10B981]/40 bg-[#141414] px-3.5 py-2 flex items-center justify-center gap-2 text-xs font-medium text-[#10B981]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            {isSi
              ? "ඔබ ආරක්ෂිතයි (Safe)! තරඟය අවසන් වන තුරු නරඹන්න."
              : "You are Safe! Watching remaining players finish."}
          </span>
        </div>
      )}

      {/* Shared 4-Seat CardTable */}
      <CardTable
        seats={seatsMeta}
        activeSeat={state.activeSeat}
        trumpSuit={null}
        trickCards={displayEvent ? displayEvent.cards : state.currentTrick}
        winningSeat={displayEvent ? displayEvent.winnerOrPunishedSeat : null}
        playerCards={state.hands[0]}
        legalCardIds={legalCardIds}
        isMyTurn={isMyPlayTurn}
        statusMessage={statusMessage}
        centerOverlay={centerOverlay}
        onPlayCard={handlePlayCard}
      />

      {/* Mid-Game Rules Sheet */}
      <HowToPlaySheet
        gameId="seetu-atti"
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
      />
    </div>
  );
}
