"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Gamepad2,
  Grid2x2,
  Spade,
  X,
} from "lucide-react";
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
    role: "Spring card & board animations",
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
      {/* Main Games Hub Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.18em] text-neutral-400">
            {isSi ? "S.K.Tech ක්‍රීඩා පද්ධතිය" : "SKTech Arcade"}
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            {isSi ? "ක්‍රීඩා තෝරන්න" : "SKTech Games"}
          </h1>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {isSi
              ? "ඔබට ක්‍රීඩා කිරීමට අවශ්‍ය අංශය තෝරන්න — කාඩ් ක්‍රීඩා හෝ පුවරු ක්‍රීඩා."
              : "Choose your category — classic Sri Lankan Card Games or strategy Board Games."}
          </p>
        </div>
        <div className="h-9 w-9 rounded-xl border border-[#2A2A2A] bg-[#141414] flex items-center justify-center shrink-0">
          <Gamepad2 className="h-4 w-4 text-[#F59E0B]" />
        </div>
      </div>

      {/* Category 1: Card Games */}
      <Card className="border-[#F59E0B]/40">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-xl border border-[#F59E0B]/40 bg-black flex items-center justify-center shrink-0">
                <Spade className="h-5 w-5 text-[#F59E0B]" />
              </div>
              <div>
                <CardTitle className="text-base">
                  {isSi ? "කාඩ් ක්‍රීඩා" : "Card Games"}
                </CardTitle>
                <p className="text-[11px] text-neutral-400">
                  {isSi
                    ? "ඕමි · 304 · සීට්ටු"
                    : "Omi · 304 · Seetu Atti"}
                </p>
              </div>
            </div>
            <Badge variant="coin">
              {isSi ? "ක්‍රීඩා 3ක්" : "3 Live"}
            </Badge>
          </div>
          <CardDescription className="pt-2">
            {isSi
              ? "ශ්‍රී ලංකාවේ ජනප්‍රිය කාඩ් ක්‍රීඩා — ඕමි, 304 සහ සීට්ටු ස්මාර්ට් AI සමඟ."
              : "Classic Sri Lankan trick-taking and shedding card games powered by the SKTech Card Engine."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/games/cards"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full font-semibold"
            )}
          >
            <span>{isSi ? "කාඩ් ක්‍රීඩා විවෘත කරන්න" : "Open Card Games"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardContent>
      </Card>

      {/* Category 2: Board Games */}
      <Card className="border-[#F59E0B]/40">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-xl border border-[#F59E0B]/40 bg-black flex items-center justify-center shrink-0">
                <Grid2x2 className="h-5 w-5 text-[#F59E0B]" />
              </div>
              <div>
                <CardTitle className="text-base">
                  {isSi ? "පුවරු ක්‍රීඩා" : "Board Games"}
                </CardTitle>
                <p className="text-[11px] text-neutral-400">
                  {isSi
                    ? "චෙස් · දාම් (ළඟදීම) · ඔළිඳ (ළඟදීම)"
                    : "Chess · Daam & Olinda (Soon)"}
                </p>
              </div>
            </div>
            <Badge variant="coin">
              {isSi ? "ක්‍රීඩා 1ක්" : "1 Live"}
            </Badge>
          </div>
          <CardDescription className="pt-2">
            {isSi
              ? "3-මට්ටම් AI හෝ මිතුරෙකු සමඟ ක්‍රීඩා කළ හැකි උපායමාර්ගික පුවරු ක්‍රීඩා."
              : "Strategy board games with multi-level AI and local 2-player Pass & Play."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/games/board"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full font-semibold"
            )}
          >
            <span>{isSi ? "පුවරු ක්‍රීඩා විවෘත කරන්න" : "Open Board Games"}</span>
            <ArrowRight className="h-4 w-4" />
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
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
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
                    ? "100% අවසරලත් විවෘත මූලාශ්‍ර සහ S.K.Tech මුල් කේත මත ගොඩනගා ඇත."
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

            <div className="divide-y divide-[#2A2A2A] border-y border-[#2A2A2A] max-h-[55vh] overflow-y-auto">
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
