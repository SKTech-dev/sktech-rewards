"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Crown, Pause, Play, RotateCcw, Trophy } from "lucide-react";
import { CardTable } from "@/components/card-table/CardTable";
import { ScoreBoard } from "@/components/card-table/ScoreBoard";
import { HowToPlaySheet } from "@/components/games/rules/HowToPlaySheet";
import { useLanguage } from "@/components/language-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { SUITS } from "@/lib/card-engine/deck";
import {
  OMI_TARGET_TOKENS,
  omiPlugin,
  type OmiLastTrick,
  type OmiMove,
  type OmiState,
} from "@/lib/card-engine/games/omi";
import {
  hapticSnap,
  hapticTap,
  hapticTrump,
  hapticWin,
} from "@/lib/card-engine/haptics";
import {
  isSoundMuted,
  playDeal,
  playFlip,
  playSnap,
  playTrumpCut,
  playWin,
  toggleSoundMuted,
} from "@/lib/card-engine/sound";
import {
  type Card,
  type MatchResult,
  type Seat,
  type Suit,
  SUIT_LABELS,
  SUIT_SYMBOLS,
} from "@/lib/card-engine/types";
import { cn } from "@/lib/utils";

const SAVED_MATCH_KEY = "sktech-omi-saved-match-v1";

function createMatchSeed(): string {
  return `omi-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function loadSavedOmiState(): OmiState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SAVED_MATCH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OmiState;
    if (
      parsed &&
      parsed.gameId === "omi" &&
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

function saveOmiState(state: OmiState): void {
  if (typeof window === "undefined") return;
  try {
    if (state.phase === "match_end") {
      window.localStorage.removeItem(SAVED_MATCH_KEY);
    } else {
      window.localStorage.setItem(SAVED_MATCH_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota/permission errors
  }
}

function clearSavedOmiState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SAVED_MATCH_KEY);
  } catch {
    // Ignore storage errors
  }
}

export default function OmiGamePage() {
  const { lang } = useLanguage();
  const isSi = lang === "si";

  const [state, setState] = useState<OmiState>(() =>
    omiPlugin.initMatch("omi-initial-seed")
  );
  const [hydrated, setHydrated] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [displayTrick, setDisplayTrick] = useState<OmiLastTrick | null>(null);
  const [roundBanner, setRoundBanner] = useState<string | null>(null);
  const [lastMatchResult, setLastMatchResult] = useState<MatchResult | null>(
    null
  );

  const matchCompletedRef = useRef(false);

  // Sync mute preference & restore saved match (or start fresh match) on mount
  useEffect(() => {
    const saved = loadSavedOmiState();
    const timer = window.setTimeout(() => {
      setMuted(isSoundMuted());
      if (saved) {
        setState(saved);
        setPaused(true);
      } else {
        setState(omiPlugin.initMatch(createMatchSeed()));
        playDeal();
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Auto-persist active match state so player can leave and come back seamlessly
  useEffect(() => {
    if (!hydrated) return;
    saveOmiState(state);
  }, [state, hydrated]);

  /**
   * Clean match completion hook (Phase 2 coin ledger / server verification will plug in here).
   */
  const onMatchComplete = useCallback((result: MatchResult) => {
    setLastMatchResult(result);
    if (result.winnerTeam === 0) {
      playWin();
      hapticWin();
    }
  }, []);

  // Trigger onMatchComplete once when match finishes
  useEffect(() => {
    if (
      state.phase === "match_end" &&
      state.winnerTeam !== null &&
      !matchCompletedRef.current
    ) {
      matchCompletedRef.current = true;
      const timer = window.setTimeout(() => {
        onMatchComplete({
          gameId: omiPlugin.id,
          seed: state.seed,
          winnerTeam: state.winnerTeam!,
          scores: [state.teamTokens[0], state.teamTokens[1]],
          roundsPlayed: state.roundNumber,
          completedAt: new Date().toISOString(),
        });
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [
    state.phase,
    state.winnerTeam,
    state.seed,
    state.teamTokens,
    state.roundNumber,
    onMatchComplete,
  ]);

  const applyAndAnimateMove = useCallback(
    (current: OmiState, move: OmiMove) => {
      const next = omiPlugin.applyMove(current, move);

      if (move.type === "select_trump") {
        playFlip();
        hapticTap();
        setState(next);
        return;
      }

      // Card played
      const trickJustFinished =
        current.currentTrick.length === 3 && next.lastTrick !== null;

      if (trickJustFinished && next.lastTrick) {
        if (next.lastTrick.wasTrumpCut) {
          playTrumpCut();
          hapticTrump();
        } else {
          playSnap();
          hapticSnap();
        }
        setDisplayTrick(next.lastTrick);
        setState(next);
      } else {
        const playedCard = current.hands[move.seat].find(
          (c) => c.id === move.cardId
        );
        const leadSuit = current.currentTrick[0]?.card.suit;
        const isCut =
          playedCard &&
          leadSuit &&
          current.trumpSuit &&
          playedCard.suit === current.trumpSuit &&
          leadSuit !== current.trumpSuit;

        if (isCut) {
          playTrumpCut();
          hapticTrump();
        } else {
          playSnap();
          hapticSnap();
        }
        setState(next);
      }
    },
    []
  );

  // Pause briefly after each completed 4-card trick so players see the winner
  useEffect(() => {
    if (!displayTrick || paused) return;
    const timer = window.setTimeout(() => {
      setDisplayTrick(null);
    }, 950);
    return () => window.clearTimeout(timer);
  }, [displayTrick, paused]);

  // Score round automatically once the last trick pause finishes
  useEffect(() => {
    if (paused || state.phase !== "round_end" || displayTrick) return;

    const timer = window.setTimeout(() => {
      const { nextState, result } = omiPlugin.scoreRound(state);
      setRoundBanner(isSi ? result.summarySi : result.summaryEn);
      setState(nextState);
      if (nextState.phase !== "match_end") {
        playDeal();
      }
    }, 450);

    return () => window.clearTimeout(timer);
  }, [state, displayTrick, isSi, paused]);

  // Auto-dismiss round summary banner
  useEffect(() => {
    if (!roundBanner) return;
    const timer = window.setTimeout(() => setRoundBanner(null), 3500);
    return () => window.clearTimeout(timer);
  }, [roundBanner]);

  // Bot turn runner (Seats 1, 2, 3)
  useEffect(() => {
    if (!hydrated || paused || rulesOpen || displayTrick) return;
    if (state.phase !== "trump_select" && state.phase !== "playing") return;
    if (state.activeSeat === 0) return;

    const delay = state.phase === "trump_select" ? 750 : 600;
    const timer = window.setTimeout(() => {
      const botMove = omiPlugin.getBotMove(state, state.activeSeat);
      applyAndAnimateMove(state, botMove);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [state, displayTrick, applyAndAnimateMove, paused, rulesOpen, hydrated]);

  const legalMoves = useMemo(
    () =>
      displayTrick || state.activeSeat !== 0
        ? []
        : omiPlugin.getLegalMoves(state, 0),
    [state, displayTrick]
  );

  const legalCardIds = useMemo(() => {
    const ids = new Set<string>();
    for (const m of legalMoves) {
      if (m.type === "play_card") ids.add(m.cardId);
    }
    return ids;
  }, [legalMoves]);

  function handleSelectTrump(suit: Suit) {
    if (paused || state.phase !== "trump_select" || state.activeSeat !== 0) return;
    applyAndAnimateMove(state, { type: "select_trump", seat: 0, suit });
  }

  function handlePlayCard(card: Card) {
    if (paused || displayTrick) return;
    if (state.phase !== "playing" || state.activeSeat !== 0) return;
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
    clearSavedOmiState();
    setPaused(false);
    setDisplayTrick(null);
    setRoundBanner(null);
    setLastMatchResult(null);
    setState(omiPlugin.initMatch(createMatchSeed()));
    playDeal();
    hapticTap();
  }

  function handleToggleMute() {
    const nextMuted = toggleSoundMuted();
    setMuted(nextMuted);
  }

  const seatsMeta: Record<Seat, { name: string; cardCount: number }> = {
    0: { name: isSi ? "ඔබ" : "You", cardCount: state.hands[0].length },
    1: { name: isSi ? "ප්‍රතිවාදී 1" : "East", cardCount: state.hands[1].length },
    2: { name: isSi ? "සගයා" : "Partner", cardCount: state.hands[2].length },
    3: { name: isSi ? "ප්‍රතිවාදී 2" : "West", cardCount: state.hands[3].length },
  };

  const isMyPlayTurn =
    !paused && !displayTrick && state.phase === "playing" && state.activeSeat === 0;
  const isMyTrumpTurn =
    !paused && state.phase === "trump_select" && state.activeSeat === 0;

  const statusMessage = useMemo(() => {
    if (paused) {
      return isSi ? "ක්‍රීඩාව නවතා ඇත (සුරැකුණි)" : "Game Paused (Progress Saved)";
    }
    if (displayTrick) {
      const winnerName = seatsMeta[displayTrick.winnerSeat].name;
      return isSi
        ? `${winnerName} මෙම අත දිනාගත්තා`
        : `${winnerName} won the trick`;
    }
    if (state.phase === "trump_select") {
      return isMyTrumpTurn
        ? isSi
          ? "තුරුම්පු තෝරන්න"
          : "Choose Trump Suit"
        : isSi
          ? `${seatsMeta[state.activeSeat].name} තුරුම්පු තෝරමින්...`
          : `${seatsMeta[state.activeSeat].name} choosing trump...`;
    }
    if (state.phase === "playing") {
      return isMyPlayTurn
        ? isSi
          ? "ඔබේ වාරය — කාඩ්පතක් තෝරන්න"
          : "Your Turn — Play a Card"
        : isSi
          ? `${seatsMeta[state.activeSeat].name} ක්‍රීඩා කරමින්...`
          : `${seatsMeta[state.activeSeat].name} thinking...`;
    }
    if (state.phase === "match_end") {
      return state.winnerTeam === 0
        ? isSi
          ? "ඔබේ කණ්ඩායම ජයගත්තා!"
          : "Your Team Won!"
        : isSi
          ? "ප්‍රතිවාදීන් ජයගත්තා"
          : "Opponents Won";
    }
    return isSi ? "ඊළඟ වටය සූදානම් වෙමින්..." : "Preparing next round...";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, displayTrick, state.phase, state.activeSeat, state.winnerTeam, isSi, isMyPlayTurn, isMyTrumpTurn]);

  // In-table overlay (Trump selection keeps PlayerHand visible) vs Full-viewport modal (Pause / Match End)
  let centerOverlay: React.ReactNode = null;
  let modalOverlay: React.ReactNode = null;

  if (paused && state.phase !== "match_end") {
    modalOverlay = (
      <div className="w-full max-w-[300px] rounded-2xl border border-[#2A2A2A] bg-[#141414] p-5 space-y-4 text-center">
        <div className="mx-auto h-10 w-10 rounded-full border border-[#F59E0B]/40 bg-black flex items-center justify-center">
          <Pause className="h-4 w-4 text-[#F59E0B]" />
        </div>

        <div className="space-y-1">
          <h2 className="text-base font-semibold text-white">
            {isSi ? "ක්‍රීඩාව නවතා ඇත" : "Game Paused"}
          </h2>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {isSi
              ? "ඔබේ තරඟය ස්වයංක්‍රීයව සුරැකී ඇත. ඕනෑම වේලාවක නැවත පැමිණ දිගටම ක්‍රීඩා කළ හැක."
              : "Your match progress is saved automatically. Leave anytime and resume right here."}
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
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}
          >
            {isSi ? "සුරැකී පිටවන්න" : "Save & Exit"}
          </Link>
        </div>
      </div>
    );
  } else if (isMyTrumpTurn) {
    centerOverlay = (
      <div className="w-full max-w-[280px] rounded-2xl border border-[#2A2A2A] bg-[#141414] p-4 space-y-3 text-center">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#F59E0B]">
            {isSi ? "තුරුම්පු තෝරන්න" : "Select Trump"}
          </p>
          <p className="text-xs text-neutral-400">
            {isSi
              ? "ඔබේ පළමු කාඩ් 4 බලා තුරුම්පු වර්ගය තෝරන්න."
              : "Inspect your first 4 cards below and pick the trump suit."}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {SUITS.map((suit) => {
            const isRed = suit === "hearts" || suit === "diamonds";
            return (
              <button
                key={suit}
                type="button"
                onClick={() => handleSelectTrump(suit)}
                className="rounded-xl border border-[#2A2A2A] bg-black px-3 py-2.5 flex items-center justify-center gap-2 hover:border-[#F59E0B] transition-colors cursor-pointer"
              >
                <span
                  className={cn(
                    "text-lg leading-none",
                    isRed ? "text-[#EF4444]" : "text-white"
                  )}
                >
                  {SUIT_SYMBOLS[suit]}
                </span>
                <span className="text-xs font-medium text-white">
                  {isSi ? SUIT_LABELS[suit].si : SUIT_LABELS[suit].en}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  } else if (state.phase === "match_end") {
    const weWon = state.winnerTeam === 0;
    modalOverlay = (
      <div className="w-full max-w-[320px] rounded-2xl border border-[#2A2A2A] bg-[#141414] p-5 space-y-4 text-center">
        <div className="mx-auto h-11 w-11 rounded-full border border-[#F59E0B]/40 bg-black flex items-center justify-center">
          {weWon ? (
            <Crown className="h-5 w-5 text-[#F59E0B]" />
          ) : (
            <Trophy className="h-5 w-5 text-neutral-400" />
          )}
        </div>

        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white">
            {weWon
              ? isSi
                ? "සුභ පැතුම්! ඔබ ජයගත්තා"
                : "Victory! Match Won"
              : isSi
                ? "තරඟය අවසන්"
                : "Match Complete"}
          </h2>
          <p className="text-xs text-neutral-400">
            {isSi
              ? `අවසන් ලකුණු: ඔබ ${state.teamTokens[0]} – ${state.teamTokens[1]} ප්‍රතිවාදීන්`
              : `Final Score: You ${state.teamTokens[0]} – ${state.teamTokens[1]} Opponents`}
          </p>
          {lastMatchResult && (
            <p className="text-[10px] font-mono text-neutral-500 pt-1">
              Seed: {lastMatchResult.seed} · {lastMatchResult.roundsPlayed}{" "}
              {isSi ? "වට" : "rounds"}
            </p>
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
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}
          >
            {isSi ? "ක්‍රීඩා මධ්‍යස්ථානයට" : "Back to Games"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Compact ScoreBoard */}
      <ScoreBoard
        gameTitle={isSi ? "ඕමි (Omi)" : "Omi (ඕමි)"}
        team0Label={isSi ? "ඔබ + සගයා" : "You & Partner"}
        team1Label={isSi ? "ප්‍රතිවාදීන්" : "Opponents"}
        team0Score={state.teamTokens[0]}
        team1Score={state.teamTokens[1]}
        targetScore={OMI_TARGET_TOKENS}
        roundNumber={state.roundNumber}
        tricksWon={state.tricksWon}
        carryOverTokens={state.carryOverTokens}
        muted={muted}
        onToggleMute={handleToggleMute}
        paused={paused}
        onTogglePause={state.phase === "match_end" ? undefined : handleTogglePause}
        onOpenHelp={() => setRulesOpen(true)}
        onRestart={handleRestart}
      />

      {/* Round Result Banner */}
      {roundBanner && (
        <div
          role="status"
          className="rounded-xl border border-[#10B981]/40 bg-[#141414] px-3.5 py-2 text-xs text-white text-center"
        >
          {roundBanner}
        </div>
      )}

      {/* Shared Smooth 4-Seat CardTable */}
      <CardTable
        seats={seatsMeta}
        activeSeat={state.activeSeat}
        trumpSuit={state.trumpSuit}
        trumpLabel={isSi ? "තුරුම්පු" : "Trump"}
        trickCards={displayTrick ? displayTrick.cards : state.currentTrick}
        winningSeat={displayTrick ? displayTrick.winnerSeat : null}
        playerCards={state.hands[0]}
        legalCardIds={legalCardIds}
        isMyTurn={isMyPlayTurn}
        statusMessage={statusMessage}
        centerOverlay={centerOverlay}
        modalOverlay={modalOverlay}
        onPlayCard={handlePlayCard}
      />

      {/* Mid-Game Rules Sheet (Preserves Match State) */}
      <HowToPlaySheet
        gameId="omi"
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
      />
    </div>
  );
}
