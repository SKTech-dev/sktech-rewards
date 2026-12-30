"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Crown, Grid2x2 } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function BoardGamesPage() {
  const { lang } = useLanguage();
  const isSi = lang === "si";

  return (
    <div className="space-y-4">
      {/* Back Link & Header */}
      <div className="space-y-2">
        <Link
          href="/games"
          className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{isSi ? "සියලු ක්‍රීඩා" : "All Games"}</span>
        </Link>

        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-[0.18em] text-neutral-400">
              {isSi ? "S.K.Tech පුවරු එන්ජිම" : "SKTech Board Engine"}
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              {isSi ? "පුවරු ක්‍රීඩා" : "Board Games"}
            </h1>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {isSi
                ? "AI සමඟ හෝ එකම දුරකථනයේ මිතුරෙකු සමඟ ක්‍රීඩා කළ හැකි උපායමාර්ගික පුවරු ක්‍රීඩා."
                : "Classic strategy board games with multi-level AI and local 2-player Pass & Play."}
            </p>
          </div>
          <div className="h-9 w-9 rounded-xl border border-[#2A2A2A] bg-[#141414] flex items-center justify-center shrink-0">
            <Grid2x2 className="h-4 w-4 text-[#F59E0B]" />
          </div>
        </div>
      </div>

      {/* Board Game #1: Chess */}
      <Card className="border-[#F59E0B]/40">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg border border-[#F59E0B]/40 bg-black flex items-center justify-center">
                <Grid2x2 className="h-4 w-4 text-[#F59E0B]" />
              </div>
              <div>
                <CardTitle className="text-base">
                  {isSi ? "චෙස් (Chess)" : "Chess (චෙස්)"}
                </CardTitle>
                <p className="text-[11px] text-neutral-400">
                  {isSi
                    ? "8×8 පුවරුව · 3-මට්ටම් AI · 2P මිතුරෙක් සමඟ"
                    : "8×8 Strategy · 3-Level AI · 2P Pass & Play"}
                </p>
              </div>
            </div>
            <Badge variant="coin">
              <Crown className="h-3 w-3" />
              <span>{isSi ? "සජීවී" : "Live"}</span>
            </Badge>
          </div>
          <CardDescription className="pt-2">
            {isSi
              ? "පහසු, මධ්‍යම හෝ දුෂ්කර AI සමඟ තරඟ කරන්න — නැතහොත් එකම දුරකථනයෙන් මිතුරෙකු සමඟ ක්‍රීඩා කරන්න."
              : "Challenge our 3-level Minimax Alpha-Beta AI (Easy / Medium / Hard) or play locally with a friend."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-2">
          <Link
            href="/games/chess"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "flex-1 font-semibold"
            )}
          >
            <span>{isSi ? "දැන් ක්‍රීඩා කරන්න" : "Play Now"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/games/chess/rules"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "shrink-0 px-3.5"
            )}
          >
            <BookOpen className="h-4 w-4" />
            <span>{isSi ? "නීති" : "Rules"}</span>
          </Link>
        </CardContent>
      </Card>

      {/* Board Game #2: Daam (Live) */}
      <Card className="border-[#F59E0B]/40">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg border border-[#F59E0B]/40 bg-black flex items-center justify-center">
                <Crown className="h-4 w-4 text-[#F59E0B]" />
              </div>
              <div>
                <CardTitle className="text-base">
                  {isSi ? "දාම් (Daam / Checkers)" : "Daam (දාම් / Checkers)"}
                </CardTitle>
                <p className="text-[11px] text-neutral-400">
                  {isSi
                    ? "8×8 සම්මත · 10×10 පියාඹන රජු · 3-මට්ටම් AI"
                    : "8×8 Classic · 10×10 Flying King · 3-Level AI"}
                </p>
              </div>
            </div>
            <Badge variant="coin">
              <Crown className="h-3 w-3" />
              <span>{isSi ? "සජීවී" : "Live"}</span>
            </Badge>
          </div>
          <CardDescription className="pt-2">
            {isSi
              ? "බහු-කැපීම් (multi-jump), අනිවාර්ය කැපීම සහ 10×10 පියාඹන රජු සමඟ ශ්‍රී ලාංකික දාම් ක්‍රීඩා කරන්න."
              : "Multi-jump chains, mandatory captures, and both 8×8 Classic & 10×10 Flying-King Daam."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-2">
          <Link
            href="/games/daam"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "flex-1 font-semibold"
            )}
          >
            <span>{isSi ? "දැන් ක්‍රීඩා කරන්න" : "Play Now"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/games/daam/rules"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "shrink-0 px-3.5"
            )}
          >
            <BookOpen className="h-4 w-4" />
            <span>{isSi ? "නීති" : "Rules"}</span>
          </Link>
        </CardContent>
      </Card>

      {/* Upcoming: Olinda Keliya */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">
                {isSi ? "ඔළිඳ කෙළිය (Olinda Keliya)" : "Olinda Keliya"}
              </CardTitle>
              <p className="text-[11px] text-neutral-400">
                {isSi
                  ? "සාම්ප්‍රදායික ශ්‍රී ලාංකික පුවරු ක්‍රීඩාව"
                  : "Traditional Sri Lankan Mancala Board Game"}
              </p>
            </div>
            <Badge>{isSi ? "ළඟදීම" : "Coming Soon"}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Button variant="outline" size="default" className="w-full" disabled>
            {isSi ? "ළඟදීම" : "Coming Soon"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
