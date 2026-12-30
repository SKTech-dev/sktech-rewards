"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Crown, Gamepad2, Grid2x2, Spade, X } from "lucide-react";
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

const OPEN_SOURCE_CREDITS = [
  {
    name: "Next.js & React",
    license: "MIT License",
    role: "App Router framework & UI runtime",
  },
  {
    name: "Framer Motion",
    license: "MIT License",
    role: "Spring card animations & 3D flip transitions",
  },
  {
    name: "Tailwind CSS",
    license: "MIT License",
    role: "90-8-2 luxury dark styling system",
  },
  {
    name: "Lucide Icons",
    license: "ISC License",
    role: "Monochrome vector UI icons",
  },
  {
    name: "chess.js",
    license: "BSD-2-Clause License",
    role: "Move generation, legal validation, checkmate & draw rules for Chess",
  },
  {
    name: "SKTech Card & Board Engines",
    license: "Original S.K.Tech Implementation",
    role: "Custom SVG/CSS cards & chess pieces, Mulberry32 shuffle, Omi / 304 / Seetu Atti rules, Minimax Alpha-Beta Chess AI & Web Audio synth",
  },
  {
    name: "amarnath3003/CardGame (Concept Inspiration)",
    license: "Apache-2.0 / MIT",
    role: "Conceptual inspiration for classic Sri Lankan Seetu Atti gameplay flow (implemented from scratch in TypeScript)",
  },
];

export default function GamesHubPage() {
  const { lang } = useLanguage();
  const [licensesOpen, setLicensesOpen] = useState(false);

  const isSi = lang === "si";

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.18em] text-neutral-400">
            {isSi ? "S.K.Tech කාඩ් එන්ජිම" : "SKTech Card Engine"}
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            {isSi ? "ක්‍රීඩා මධ්‍යස්ථානය" : "Card Games"}
          </h1>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {isSi
              ? "ශ්‍රී ලංකාවේ ජනප්‍රිය කාඩ් ක්‍රීඩා — සුමට චලන, ස්මාර්ට් AI සහ තරඟ සඳහා සූදානම්."
              : "Classic Sri Lankan card games built on our deterministic competition-ready card engine."}
          </p>
        </div>
        <div className="h-9 w-9 rounded-xl border border-[#2A2A2A] bg-[#141414] flex items-center justify-center shrink-0">
          <Gamepad2 className="h-4 w-4 text-[#F59E0B]" />
        </div>
      </div>

      {/* Section 1: Card Games */}
      <h2 className="text-xs uppercase tracking-[0.16em] text-neutral-400 px-0.5 pt-1">
        {isSi ? "කාඩ් ක්‍රීඩා" : "Card Games"}
      </h2>

      {/* Game #1: Omi (Live) */}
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

      {/* Game #2: 304 (Live) */}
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

      {/* Game #3: Seetu Atti (Live) */}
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

      {/* Section 2: Board Games */}
      <h2 className="text-xs uppercase tracking-[0.16em] text-neutral-400 px-0.5 pt-2">
        {isSi ? "පුවරු ක්‍රීඩා" : "Board Games"}
      </h2>

      {/* Board Game #1: Chess (Live) */}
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

      {/* Open Source Licenses & Credits Trigger */}
      <div className="pt-2 flex justify-center">
        <button
          type="button"
          onClick={() => setLicensesOpen(true)}
          className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>
            {isSi
              ? "විවෘත මූලාශ්‍ර බලපත්‍ර සහ ගෞරවයන්"
              : "Open Source Licenses & Credits"}
          </span>
        </button>
      </div>

      {/* Open Source Licenses & Credits Modal */}
      {licensesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Open Source Licenses and Credits"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#2A2A2A] bg-[#141414] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  {isSi
                    ? "විවෘත මූලාශ්‍ර බලපත්‍ර සහ ගෞරවයන්"
                    : "Open Source Licenses & Credits"}
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  {isSi
                    ? "මෙම කාඩ් එන්ජිම 100% අවසරලත් විවෘත මූලාශ්‍ර සහ S.K.Tech මුල් කේත මත ගොඩනගා ඇත."
                    : "Built cleanly with permissive open-source packages and original S.K.Tech artwork & audio."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLicensesOpen(false)}
                aria-label="Close modal"
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="divide-y divide-[#2A2A2A] border-y border-[#2A2A2A]">
              {OPEN_SOURCE_CREDITS.map((item) => (
                <div key={item.name} className="py-2.5 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">
                      {item.name}
                    </span>
                    <span className="text-[10px] font-mono text-[#10B981]">
                      {item.license}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-400">{item.role}</p>
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="default"
              size="sm"
              className="w-full"
              onClick={() => setLicensesOpen(false)}
            >
              {isSi ? "වසන්න" : "Close"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
