"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Crown, Gamepad2, Spade } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function CardGamesPage() {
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
              {isSi ? "S.K.Tech කාඩ් එන්ජිම" : "SKTech Card Engine"}
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              {isSi ? "කාඩ් ක්‍රීඩා" : "Card Games"}
            </h1>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {isSi
                ? "ශ්‍රී ලංකාවේ ජනප්‍රිය කාඩ් ක්‍රීඩා — සුමට චලන සහ ස්මාර්ට් AI සමඟ."
                : "Classic Sri Lankan card games built on our deterministic competition-ready card engine."}
            </p>
          </div>
          <div className="h-9 w-9 rounded-xl border border-[#2A2A2A] bg-[#141414] flex items-center justify-center shrink-0">
            <Spade className="h-4 w-4 text-[#F59E0B]" />
          </div>
        </div>
      </div>

      {/* Game #1: Omi */}
      <Card className="border-[#F59E0B]/40">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg border border-[#F59E0B]/40 bg-black flex items-center justify-center">
                <Spade className="h-4 w-4 text-[#F59E0B]" />
              </div>
              <div>
                <CardTitle className="text-base">
                  {isSi ? "ඕමි (Omi)" : "Omi (ඕමි)"}
                </CardTitle>
                <p className="text-[11px] text-neutral-400">
                  {isSi
                    ? "කාඩ් 32 · කණ්ඩායම් 2 · ටෝකන් 10"
                    : "32-Card Deck · 2v2 Teams · First to 10 Tokens"}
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
              ? "කාඩ් 4න් තුරුම්පු තෝරා, ස්මාර්ට් AI සගයා සමඟ 4–4 සම අමතර ටෝකන් නීතිය ඇතුළුව සම්පූර්ණ ඕමි තරඟයක් ක්‍රීඩා කරන්න."
              : "Pick trump from your first 4 cards, team up with a smart AI partner, and play full 8-trick rounds with authentic 4–4 tie carry-over rules."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-2">
          <Link
            href="/games/omi"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "flex-1 font-semibold"
            )}
          >
            <span>{isSi ? "දැන් ක්‍රීඩා කරන්න" : "Play Now"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/games/omi/rules"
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

      {/* Game #2: 304 */}
      <Card className="border-[#F59E0B]/40">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg border border-[#F59E0B]/40 bg-black flex items-center justify-center">
                <Crown className="h-4 w-4 text-[#F59E0B]" />
              </div>
              <div>
                <CardTitle className="text-base">
                  {isSi ? "304 (තුන්සිය හතර)" : "304 (Three Hundred & Four)"}
                </CardTitle>
                <p className="text-[11px] text-neutral-400">
                  {isSi
                    ? "ලංසු තැබීම · සැඟවුණු තුරුම්පු · J-9-A-10"
                    : "Bidding · Closed Trump · J-9-A-10 (304 Pts)"}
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
              ? "160–304 අතර ලංසු තබා සැඟවුණු තුරුම්පු කාඩ්පත තෝරන්න — අවශ්‍ය මොහොතේ තුරුම්පු විවෘත කර ජයගන්න."
              : "Bid 160–304, hide your closed trump card, and reveal trump strategically to make or break the contract."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-2">
          <Link
            href="/games/304"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "flex-1 font-semibold"
            )}
          >
            <span>{isSi ? "දැන් ක්‍රීඩා කරන්න" : "Play Now"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/games/304/rules"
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

      {/* Game #3: Seetu Atti */}
      <Card className="border-[#F59E0B]/40">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg border border-[#F59E0B]/40 bg-black flex items-center justify-center">
                <Gamepad2 className="h-4 w-4 text-[#F59E0B]" />
              </div>
              <div>
                <CardTitle className="text-base">
                  {isSi ? "සීට්ටු (Seetu Atti)" : "Seetu Atti (සීට්ටු)"}
                </CardTitle>
                <p className="text-[11px] text-neutral-400">
                  {isSi
                    ? "කාඩ් 52 · තනි ක්‍රීඩකයන් 4 · CUT දඬුවම්"
                    : "52-Card Deck · 4 Solo Players · CUT Punishment"}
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
              ? "♠A සමඟ අරඹා ඔබේ කාඩ් 13 මුලින්ම අවසන් කර Safe වන්න — CUT වීමෙන් වළකින්න!"
              : "Lead with ♠A, shed all 13 cards to finish Safe, and avoid picking up the center pile on a CUT."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-2">
          <Link
            href="/games/seetu-atti"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "flex-1 font-semibold"
            )}
          >
            <span>{isSi ? "දැන් ක්‍රීඩා කරන්න" : "Play Now"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/games/seetu-atti/rules"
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
    </div>
  );
}
