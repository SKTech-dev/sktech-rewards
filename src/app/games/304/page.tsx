"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Crown, Eye, Pause, Play, RotateCcw, Trophy } from "lucide-react";
import { CardTable } from "@/components/card-table/CardTable";
import { PlayingCard } from "@/components/card-table/PlayingCard";
import { ScoreBoard } from "@/components/card-table/ScoreBoard";
import { HowToPlaySheet } from "@/components/games/rules/HowToPlaySheet";
import { useLanguage } from "@/components/language-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  THREE_OH_FOUR_TARGET_STONES,
  threeOhFourPlugin,
  type ThreeOhFourLastTrick,
  type ThreeOhFourMove,
  type ThreeOhFourState,
  VALID_304_BIDS,
} from "@/lib/card-engine/games/three-oh-four";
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
import type { Card, MatchResult, Seat } from "@/lib/card-engine/types";
import { cn } from "@/lib/utils";

const SAVED_304_KEY = "sktech-304-saved-match-v1";

function createMatchSeed(): string {
  return `304-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function loadSaved304State(): ThreeOhFourState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SAVED_304_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ThreeOhFourState;
    if (
      parsed &&
      parsed.gameId === "304" &&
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

function save304State(state: ThreeOhFourState): void {
  if (typeof window === "undefined") return;
  try {
    if (state.phase === "match_end") {
      window.localStorage.removeItem(SAVED_304_KEY);
    } else {
      window.localStorage.setItem(SAVED_304_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage errors
  }
}

function clearSaved304State(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SAVED_304_KEY);
  } catch {
    // Ignore storage errors
  }
}

export default function ThreeOhFourPage() {
  const { lang } = useLanguage();
  const isSi = lang === "si";

  const [state, setState] = useState<ThreeOhFourState>(() =>
    threeOhFourPlugin.initMatch("304-initial-seed")
  );
  const [hydrated, setHydrated] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [displayTrick, setDisplayTrick] = useState<ThreeOhFourLastTrick | null>(
    null
  );
  const [roundBanner, setRoundBanner] = useState<string | null>(null);
  const [lastMatchResult, setLastMatchResult] = useState<MatchResult | null>(
    null
  );

  const matchCompletedRef = useRef(false);

  // Restore saved match or start fresh match on mount
  useEffect(() => {
    const saved = loadSaved304State();
    const timer = window.setTimeout(() => {
      setMuted(isSoundMuted());
      if (saved) {
        setState(saved);
        setPaused(true);
      } else {
        setState(threeOhFourPlugin.initMatch(createMatchSeed()));
        playDeal();
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Auto-save active match
  useEffect(() => {
    if (!hydrated) return;
    save304State(state);
  }, [state, hydrated]);

  const onMatchComplete = useCallback((result: MatchResult) => {
    setLastMatchResult(result);
    if (result.winnerTeam === 0) {
      playWin();
      hapticWin();
    }
  }, []);

  useEffect(() => {
    if (
      state.phase === "match_end" &&
      state.winnerTeam !== null &&
      !matchCompletedRef.current
    ) {
      matchCompletedRef.current = true;
      const timer = window.setTimeout(() => {
        onMatchComplete({
          gameId: threeOhFourPlugin.id,
          seed: state.seed,
          winnerTeam: state.winnerTeam!,
          scores: [state.teamStones[0], state.teamStones[1]],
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
    state.teamStones,
    state.roundNumber,
    onMatchComplete,
  ]);

  const applyAndAnimateMove = useCallback(
    (current: ThreeOhFourState, move: ThreeOhFourMove) => {
      const next = threeOhFourPlugin.applyMove(current, move);

      if (move.type === "bid" || move.type === "pass") {
        hapticTap();
        if (next.redealCount > current.redealCount) {
          playDeal();
          setRoundBanner(
            isSi
              ? "සියලු දෙනා Pass කළා — නැවත කාඩ් බෙදනු ලැබේ."
              : "All passed — re-dealing round."
          );
        } else {
          playSnap();
        }
        setState(next);
        return;
      }

      if (move.type === "select_closed_trump") {
        playDeal();
        hapticTap();
        setState(next);
        return;
      }

      if (move.type === "reveal_trump") {
        playFlip();
        hapticTrump();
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
          next.trumpRevealed &&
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
    [isSi]
  );

  // Brief pause after each 4-card trick
  useEffect(() => {
    if (!displayTrick || paused) return;
    const timer = window.setTimeout(() => {
      setDisplayTrick(null);
    }, 950);
    return () => window.clearTimeout(timer);
  }, [displayTrick, paused]);

  // Score round automatically once the last trick clears
  useEffect(() => {
    if (paused || state.phase !== "round_end" || displayTrick) return;
    const timer = window.setTimeout(() => {
      const { nextState, result } = threeOhFourPlugin.scoreRound(state);
      setRoundBanner(isSi ? result.summarySi : result.summaryEn);
      setState(nextState);
      if (nextState.phase !== "match_end") {
        playDeal();
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [state, displayTrick, isSi, paused]);

  useEffect(() => {
    if (!roundBanner) return;
    const timer = window.setTimeout(() => setRoundBanner(null), 3500);
    return () => window.clearTimeout(timer);
  }, [roundBanner]);

  // Bot turn runner (Seats 1, 2, 3)
  useEffect(() => {
    if (!hydrated || paused || rulesOpen || displayTrick) return;
    if (
      state.phase !== "bidding" &&
      state.phase !== "closed_trump" &&
      state.phase !== "playing"
    ) {
      return;
    }
    if (state.activeSeat === 0) return;

    const delay =
      state.phase === "bidding"
        ? 650
        : state.phase === "closed_trump"
          ? 700
          : 580;

    const timer = window.setTimeout(() => {
      const botMove = threeOhFourPlugin.getBotMove(state, state.activeSeat);
      applyAndAnimateMove(state, botMove);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [state, displayTrick, applyAndAnimateMove, paused, rulesOpen, hydrated]);

  const legalMoves = useMemo(
    () =>
      paused || displayTrick || state.activeSeat !== 0
        ? []
        : threeOhFourPlugin.getLegalMoves(state, 0),
    [state, displayTrick, paused]
  );

  const legalCardIds = useMemo(() => {
    const ids = new Set<string>();
    for (const m of legalMoves) {
      if (m.type === "play_card" || m.type === "select_closed_trump") {
        ids.add(m.cardId);
      }
    }
    return ids;
  }, [legalMoves]);

  const canRevealTrump = useMemo(
    () => legalMoves.some((m) => m.type === "reveal_trump"),
    [legalMoves]
  );

  const quickBidOptions = useMemo(() => {
    const validAbove = VALID_304_BIDS.filter((b) => b > state.highestBid);
    // Show next 4 clean bid steps + 304 jump
    const picks = validAbove.slice(0, 4);
    if (validAbove.includes(304) && !picks.includes(304)) {
      picks.push(304);
    }
    return picks;
  }, [state.highestBid]);

  function handleBid(amount: number) {
    if (paused || state.phase !== "bidding" || state.activeSeat !== 0) return;
    applyAndAnimateMove(state, { type: "bid", seat: 0, amount });
  }

  function handlePass() {
    if (paused || state.phase !== "bidding" || state.activeSeat !== 0) return;
    applyAndAnimateMove(state, { type: "pass", seat: 0 });
  }

  function handleRevealTrump() {
    if (paused || !canRevealTrump) return;
    applyAndAnimateMove(state, { type: "reveal_trump", seat: 0 });
  }

  function handleCardTap(card: Card) {
    if (paused || displayTrick || state.activeSeat !== 0) return;
    if (!legalCardIds.has(card.id)) return;

    if (state.phase === "closed_trump") {
      applyAndAnimateMove(state, {
        type: "select_closed_trump",
        seat: 0,
        cardId: card.id,
      });
      return;
    }

    if (state.phase === "playing") {
      applyAndAnimateMove(state, {
        type: "play_card",
        seat: 0,
        cardId: card.id,
      });
    }
  }

  function handleTogglePause() {
    if (state.phase === "match_end") return;
    hapticTap();
    setPaused((prev) => !prev);
  }

  function handleRestart() {
    matchCompletedRef.current = false;
    clearSaved304State();
    setPaused(false);
    setDisplayTrick(null);
    setRoundBanner(null);
    setLastMatchResult(null);
    setState(threeOhFourPlugin.initMatch(createMatchSeed()));
    playDeal();
    hapticTap();
  }

  function handleToggleMute() {
    setMuted(toggleSoundMuted());
  }

  const seatsMeta: Record<Seat, { name: string; cardCount: number }> = {
    0: { name: isSi ? "ඔබ" : "You", cardCount: state.hands[0].length },
    1: { name: isSi ? "ප්‍රතිවාදී 1" : "East", cardCount: state.hands[1].length },
    2: { name: isSi ? "සගයා" : "Partner", cardCount: state.hands[2].length },
    3: { name: isSi ? "ප්‍රතිවාදී 2" : "West", cardCount: state.hands[3].length },
  };

  const isMyBiddingTurn =
    !paused && state.phase === "bidding" && state.activeSeat === 0;
  const isMyClosedTrumpTurn =
    !paused && state.phase === "closed_trump" && state.activeSeat === 0;
  const isMyHandInteractive =
    !paused &&
    !displayTrick &&
    state.activeSeat === 0 &&
    (state.phase === "playing" || state.phase === "closed_trump");

  const bidBadge =
    state.contract > 0
      ? `${isSi ? "ලංසුව" : "Bid"} ${state.contract} · ${state.roundPoints[0]}–${state.roundPoints[1]}`
      : state.highestBid > 0
        ? `${isSi ? "වත්මන්" : "Top"} ${state.highestBid}`
        : null;

  const statusMessage = useMemo(() => {
    if (paused) {
      return isSi ? "ක්‍රීඩාව නවතා ඇත (සුරැකුණි)" : "Game Paused (Progress Saved)";
    }
    if (displayTrick) {
      const winnerName = seatsMeta[displayTrick.winnerSeat].name;
      return isSi
        ? `${winnerName} (+${displayTrick.pointsWon} ලකුණු)`
        : `${winnerName} won (+${displayTrick.pointsWon} pts)`;
    }
    if (state.phase === "bidding") {
      return isMyBiddingTurn
        ? isSi
          ? "ඔබේ ලංසුව තෝරන්න"
          : "Place Your Bid or Pass"
        : isSi
          ? `${seatsMeta[state.activeSeat].name} ලංසු තබමින්...`
          : `${seatsMeta[state.activeSeat].name} bidding...`;
    }
    if (state.phase === "closed_trump") {
      return isMyClosedTrumpTurn
        ? isSi
          ? "සැඟවුණු තුරුම්පු කාඩ්පත තෝරන්න"
          : "Tap a Card Below to Hide as Trump"
        : isSi
          ? `${seatsMeta[state.activeSeat].name} තුරුම්පු සඟවමින්...`
          : `${seatsMeta[state.activeSeat].name} setting closed trump...`;
    }
    if (state.phase === "playing") {
      return state.activeSeat === 0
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
  }, [
    paused,
    displayTrick,
    state.phase,
    state.activeSeat,
    state.winnerTeam,
    isSi,
    isMyBiddingTurn,
    isMyClosedTrumpTurn,
  ]);

  // Closed Trump 3D Flip Indicator Slot on the Table
  const closedTrumpSlot = state.closedTrumpCard ? (
    <div className="flex flex-col items-end gap-1">
      <PlayingCard
        card={state.closedTrumpCard}
        faceDown={!state.trumpRevealed}
        size="xs"
        isTrump={state.trumpRevealed}
      />
      <span className="text-[9px] uppercase tracking-wider text-neutral-400">
        {state.trumpRevealed
          ? isSi
            ? "විවෘතයි"
            : "Open"
          : isSi
            ? "සැඟවුණු"
            : "Closed"}
      </span>
    </div>
  ) : null;

  // In-table overlay (Bid Selector keeps PlayerHand visible) vs Full-viewport modal (Pause / Match End)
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
              ? "ඔබේ 304 තරඟය ස්වයංක්‍රීයව සුරැකී ඇත."
              : "Your 304 match is saved automatically. Resume anytime."}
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
  } else if (isMyBiddingTurn) {
    centerOverlay = (
      <div className="w-full max-w-[285px] rounded-2xl border border-[#2A2A2A] bg-[#141414] p-4 space-y-3 text-center">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#F59E0B]">
            {isSi ? "ලංසු අදියර" : "Bidding Phase"}
          </p>
          <p className="text-xs text-neutral-400">
            {state.highestBid > 0
              ? isSi
                ? `වත්මන් ඉහළම ලංසුව: ${state.highestBid}`
                : `Current highest bid: ${state.highestBid}`
              : isSi
                ? "පළමු කාඩ් 4 බලා ලංසුවක් තබන්න (160–304)."
                : "Inspect your 4 cards below and bid (160–304) or pass."}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {quickBidOptions.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => handleBid(amount)}
              className={cn(
                "h-9 rounded-lg border text-xs font-semibold tabular-nums transition-colors cursor-pointer",
                amount === 304
                  ? "border-[#F59E0B] bg-black text-[#F59E0B] hover:bg-[#F59E0B]/10"
                  : "border-[#2A2A2A] bg-black text-white hover:border-white"
              )}
            >
              {amount}
            </button>
          ))}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full"
          onClick={handlePass}
        >
          {isSi ? "මඟ හරින්න (Pass)" : "Pass"}
        </Button>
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
                ? "සුභ පැතුම්! 304 ජයගත්තා"
                : "Victory! 304 Won"
              : isSi
                ? "තරඟය අවසන්"
                : "Match Complete"}
          </h2>
          <p className="text-xs text-neutral-400">
            {isSi
              ? `අවසන් ලකුණු: ඔබ ${state.teamStones[0]} – ${state.teamStones[1]} ප්‍රතිවාදීන්`
              : `Final Score: You ${state.teamStones[0]} – ${state.teamStones[1]} Opponents`}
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
      {/* Compact ScoreBoard */}
      <ScoreBoard
        gameTitle={isSi ? "304 (තුන්සිය හතර)" : "304"}
        team0Label={isSi ? "ඔබ + සගයා" : "You & Partner"}
        team1Label={isSi ? "ප්‍රතිවාදීන්" : "Opponents"}
        team0Score={state.teamStones[0]}
        team1Score={state.teamStones[1]}
        targetScore={THREE_OH_FOUR_TARGET_STONES}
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

      {/* Round Result / Re-deal Banner */}
      {roundBanner && (
        <div
          role="status"
          className="rounded-xl border border-[#10B981]/40 bg-[#141414] px-3.5 py-2 text-xs text-white text-center"
        >
          {roundBanner}
        </div>
      )}

      {/* Open Trump Action Bar (appears only when void in lead suit & trump is still closed) */}
      {canRevealTrump && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRevealTrump}
          className="w-full border-[#F59E0B] text-[#F59E0B] hover:bg-[#F59E0B]/10 font-semibold"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>
            {isSi ? "සැඟවුණු තුරුම්පු අරින්න (Open Trump)" : "Open Closed Trump"}
          </span>
        </Button>
      )}

      {/* Shared Smooth 4-Seat CardTable */}
      <CardTable
        seats={seatsMeta}
        activeSeat={state.activeSeat}
        trumpSuit={state.trumpRevealed ? state.trumpSuit : null}
        trumpLabel={isSi ? "තුරුම්පු" : "Trump"}
        bidBadge={bidBadge}
        closedTrumpSlot={closedTrumpSlot}
        trickCards={displayTrick ? displayTrick.cards : state.currentTrick}
        winningSeat={displayTrick ? displayTrick.winnerSeat : null}
        playerCards={state.hands[0]}
        legalCardIds={legalCardIds}
        isMyTurn={isMyHandInteractive}
        statusMessage={statusMessage}
        centerOverlay={centerOverlay}
        modalOverlay={modalOverlay}
        onPlayCard={handleCardTap}
      />

      {/* Mid-Game Rules Sheet (Preserves Match State) */}
      <HowToPlaySheet
        gameId="304"
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
      />
    </div>
  );
}
