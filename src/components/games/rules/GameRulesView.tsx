"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Layers,
  Lightbulb,
  Sparkles,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { GameRuleDoc } from "@/lib/games/rules-docs/types";
import { cn } from "@/lib/utils";

interface GameRulesViewProps {
  doc: GameRuleDoc;
  showBackLink?: boolean;
  showPlayCta?: boolean;
  compact?: boolean;
}

export function GameRulesView({
  doc,
  showBackLink = false,
  showPlayCta = false,
  compact = false,
}: GameRulesViewProps) {
  const { lang } = useLanguage();
  const isSi = lang === "si";
  const pick = (text: { en: string; si: string }) => (isSi ? text.si : text.en);

  return (
    <div className={cn("space-y-4", showPlayCta && "pb-16")}>
      {/* Header */}
      <div className="space-y-2">
        {showBackLink && (
          <Link
            href="/games"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isSi ? "ක්‍රීඩා මධ්‍යස්ථානය" : "Back to Games"}</span>
          </Link>
        )}

        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#F59E0B]">
            {isSi ? "ක්‍රීඩා නීති මාර්ගෝපදේශය" : "How to Play"}
          </p>
          <h1
            className={cn(
              "font-semibold tracking-tight text-white",
              compact ? "text-lg" : "text-xl"
            )}
          >
            {pick(doc.title)}
          </h1>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {pick(doc.tagline)}
          </p>
        </div>
      </div>

      {/* Overview 2x2 Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <Card>
          <CardContent className="p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-neutral-400">
              <Users className="h-3 w-3 text-[#F59E0B]" />
              <span>{isSi ? "ක්‍රීඩකයන්" : "Players"}</span>
            </div>
            <p className="text-xs text-white leading-snug">
              {pick(doc.overview.players)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-neutral-400">
              <Layers className="h-3 w-3 text-[#F59E0B]" />
              <span>{isSi ? "කාඩ් කට්ටලය" : "Deck"}</span>
            </div>
            <p className="text-xs text-white leading-snug">
              {pick(doc.overview.deck)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-neutral-400">
              <Target className="h-3 w-3 text-[#10B981]" />
              <span>{isSi ? "ඉලක්කය" : "Goal"}</span>
            </div>
            <p className="text-xs text-white leading-snug">
              {pick(doc.overview.goal)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-neutral-400">
              <Trophy className="h-3 w-3 text-[#F59E0B]" />
              <span>{isSi ? "ජයග්‍රහණය" : "Match Win"}</span>
            </div>
            <p className="text-xs text-white leading-snug">
              {pick(doc.overview.matchLength)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Optional Card Ranking & Points Table */}
      {doc.cardRankingTable && (
        <Card>
          <CardHeader className="pb-2.5">
            <CardTitle className="text-sm">
              {pick(doc.cardRankingTable.title)}
            </CardTitle>
            {doc.cardRankingTable.subtitle && (
              <p className="text-[11px] text-neutral-400">
                {pick(doc.cardRankingTable.subtitle)}
              </p>
            )}
          </CardHeader>
          <CardContent className="pt-0">
            <div className="rounded-lg border border-[#2A2A2A] bg-black overflow-hidden divide-y divide-[#2A2A2A]">
              {doc.cardRankingTable.rows.map((row) => (
                <div
                  key={row.rank}
                  className="px-3 py-2 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        "min-w-9 px-2 py-0.5 rounded-md border text-center text-xs font-bold font-mono shrink-0",
                        row.highlight
                          ? "border-[#F59E0B]/50 bg-[#F59E0B]/10 text-[#F59E0B]"
                          : "border-[#2A2A2A] bg-[#141414] text-white"
                      )}
                    >
                      {row.rank}
                    </span>
                    <span className="text-xs text-neutral-300 truncate">
                      {pick(row.note)}
                    </span>
                  </div>

                  {doc.cardRankingTable?.showPointsColumn &&
                    row.points !== undefined && (
                      <span
                        className={cn(
                          "text-xs font-semibold tabular-nums shrink-0",
                          row.highlight
                            ? "text-[#F59E0B]"
                            : row.points > 0
                              ? "text-white"
                              : "text-neutral-500"
                        )}
                      >
                        {row.points} {isSi ? "ල." : "pts"}
                      </span>
                    )}
                </div>
              ))}
            </div>

            {doc.cardRankingTable.totalLabel && (
              <p className="mt-2 text-right text-[11px] font-medium text-[#F59E0B]">
                {pick(doc.cardRankingTable.totalLabel)}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Numbered Round Flow Steps */}
      <Card>
        <CardHeader className="pb-2.5">
          <CardTitle className="text-sm">
            {isSi ? "වටය ක්‍රීඩා කරන ආකාරය" : "How a Round Plays"}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          {doc.steps.map((step, index) => (
            <div key={step.title.en} className="flex items-start gap-3">
              <div className="h-6 w-6 rounded-full border border-[#2A2A2A] bg-black text-xs font-semibold text-[#F59E0B] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                {index + 1}
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs font-semibold text-white">
                  {pick(step.title)}
                </p>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  {pick(step.description)}
                </p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Special Rules & Scoring Callouts */}
      <div className="space-y-2.5">
        <h2 className="text-xs uppercase tracking-[0.16em] text-neutral-400 px-0.5">
          {isSi ? "විශේෂ නීති සහ ලකුණු" : "Scoring & Special Rules"}
        </h2>
        <div className="space-y-2.5">
          {doc.specialRules.map((rule) => {
            const badgeVariant =
              rule.tone === "gold"
                ? "coin"
                : rule.tone === "emerald"
                  ? "success"
                  : "default";

            return (
              <Card key={rule.title.en}>
                <CardContent className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-white">
                      {pick(rule.title)}
                    </p>
                    <Badge variant={badgeVariant} className="shrink-0">
                      {pick(rule.badge)}
                    </Badge>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    {pick(rule.description)}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Pro Tips */}
      <Card>
        <CardHeader className="pb-2.5">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-[#10B981]" />
            <CardTitle className="text-sm">
              {isSi ? "ජයග්‍රාහී උපදෙස්" : "Pro Tips"}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-0 space-y-2.5">
          {doc.proTips.map((tip) => (
            <div key={tip.en} className="flex items-start gap-2.5">
              <Sparkles className="h-3.5 w-3.5 text-[#10B981] shrink-0 mt-0.5" />
              <p className="text-xs text-neutral-300 leading-relaxed">
                {pick(tip)}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Sticky Bottom Play Now Bar (on standalone /games/[gameId]/rules page) */}
      {showPlayCta && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-md z-20 px-4 pb-2.5 pointer-events-none">
          <Link
            href={doc.playHref}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "pointer-events-auto w-full font-semibold"
            )}
          >
            <span>{isSi ? "දැන් ක්‍රීඩා කරන්න" : "Play Now"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
