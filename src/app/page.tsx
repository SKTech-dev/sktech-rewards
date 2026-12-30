"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import {
  ArrowRight,
  Coins,
  Gamepad2,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface DailyPoint {
  date: string;
  coins: number;
}

interface WalletSummary {
  balance: number;
  socialCoins: number;
  gameCoins: number;
  totalEarned: number;
  nextRewardCost: number;
  dailyActivity: DailyPoint[];
}

function ActivitySparkline({ points }: { points: DailyPoint[] }) {
  const width = 280;
  const height = 54;
  const padX = 6;
  const padY = 8;

  const data =
    points.length > 0
      ? points
      : Array.from({ length: 7 }, (_, i) => ({ date: String(i), coins: 0 }));

  const maxVal = Math.max(...data.map((p) => p.coins), 1);
  const stepX =
    data.length > 1 ? (width - padX * 2) / (data.length - 1) : 0;

  const coords = data.map((point, idx) => {
    const x = padX + idx * stepX;
    const ratio = point.coins / maxVal;
    const y = height - padY - ratio * (height - padY * 2);
    return { x, y, coins: point.coins, date: point.date };
  });

  const polylinePoints = coords
    .map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-14 overflow-visible"
      role="img"
      aria-label="7-day coin activity sparkline"
    >
      <line
        x1={padX}
        y1={height - padY}
        x2={width - padX}
        y2={height - padY}
        stroke="#2A2A2A"
        strokeWidth="1"
      />
      <polyline
        fill="none"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={polylinePoints}
      />
      {coords.map((c) => (
        <circle
          key={c.date}
          cx={c.x}
          cy={c.y}
          r={c.coins > 0 ? 2.5 : 1.75}
          fill={c.coins > 0 ? "#F59E0B" : "#2A2A2A"}
        />
      ))}
    </svg>
  );
}

export default function HomePage() {
  const { t } = useLanguage();
  const { status } = useSession();
  const [summary, setSummary] = useState<WalletSummary | null>(null);
  const [fetchedSummary, setFetchedSummary] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") {
      return;
    }

    let active = true;
    fetch("/api/wallet/summary", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setSummary(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setFetchedSummary(true);
      });

    return () => {
      active = false;
    };
  }, [status]);

  const loading = status === "authenticated" && !fetchedSummary;

  if (status === "loading") {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="p-5 space-y-4">
            <div className="h-3 w-28 rounded bg-[#2A2A2A]" />
            <div className="h-10 w-44 rounded bg-[#2A2A2A]" />
            <div className="h-1.5 w-full rounded-full bg-[#2A2A2A]" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Signed-out Hero Welcome
  if (status !== "authenticated") {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-4 space-y-2">
            <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-400">
              {t.home.eyebrow}
            </p>
            <CardTitle className="text-2xl font-bold tracking-tight leading-snug text-white">
              {t.home.heroTitle}
            </CardTitle>
            <CardDescription className="text-xs text-neutral-400 leading-relaxed">
              {t.home.heroSubtitle}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              type="button"
              variant="default"
              size="lg"
              className="w-full font-semibold"
              onClick={() => signIn("google", { callbackUrl: "/" })}
            >
              {t.auth.continueWithGoogle}
            </Button>
          </CardContent>
        </Card>

        {/* How Social Coins + Game Coins Work */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/tasks" className="block group">
            <Card className="h-full transition-colors group-hover:border-neutral-600">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="h-8 w-8 rounded-lg border border-[#2A2A2A] bg-black flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-[#F59E0B]" />
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-neutral-500 group-hover:text-white transition-colors" />
                </div>
                <p className="text-sm font-semibold text-white">
                  {t.home.socialPreviewTitle}
                </p>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  {t.home.socialPreviewDesc}
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/games" className="block group">
            <Card className="h-full transition-colors group-hover:border-[#F59E0B]/50">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="h-8 w-8 rounded-lg border border-[#2A2A2A] bg-black flex items-center justify-center">
                    <Gamepad2 className="h-4 w-4 text-[#F59E0B]" />
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-neutral-500 group-hover:text-white transition-colors" />
                </div>
                <p className="text-sm font-semibold text-white">
                  {t.home.gamePreviewTitle}
                </p>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  {t.home.gamePreviewDesc}
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    );
  }

  const balance = summary?.balance ?? 0;
  const socialCoins = summary?.socialCoins ?? 0;
  const gameCoins = summary?.gameCoins ?? 0;
  const nextRewardCost = summary?.nextRewardCost ?? 500;
  const dailyActivity = summary?.dailyActivity ?? [];
  const weekTotal = dailyActivity.reduce((acc, d) => acc + d.coins, 0);
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((balance / Math.max(nextRewardCost, 1)) * 100))
  );

  return (
    <div className="space-y-4">
      {/* Main Unified Balance Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.16em] text-neutral-400">
              {t.home.balanceLabel}
            </span>
            <Coins className="h-5 w-5 text-[#F59E0B]" />
          </div>

          <div className="pt-2 flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tight text-white tabular-nums">
              {loading ? "—" : balance.toLocaleString()}
            </span>
            <span className="text-xs font-semibold tracking-wider text-[#F59E0B]">
              {t.home.coinsUnit}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Gold Progress Bar toward Next Reward */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400">
                {t.home.nextRewardLabel}
              </span>
              <span className="text-neutral-300 tabular-nums">
                {balance.toLocaleString()} / {nextRewardCost.toLocaleString()}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#2A2A2A] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
                style={{ width: `${Math.max(progressPercent, balance > 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>

          {/* Compact Stat Pills: Social +XXX & Games +XXX */}
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/tasks"
              className="rounded-lg border border-[#2A2A2A] bg-black px-3 py-2.5 flex items-center justify-between hover:border-neutral-600 transition-colors"
            >
              <span className="text-xs text-neutral-400 flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-neutral-400" />
                <span>{t.home.socialPill}</span>
              </span>
              <span className="text-xs font-semibold text-white tabular-nums">
                +{socialCoins.toLocaleString()}
              </span>
            </Link>

            <Link
              href="/games"
              className="rounded-lg border border-[#2A2A2A] bg-black px-3 py-2.5 flex items-center justify-between hover:border-[#F59E0B]/50 transition-colors"
            >
              <span className="text-xs text-neutral-400 flex items-center gap-1.5">
                <Gamepad2 className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>{t.home.gamesPill}</span>
              </span>
              <span className="text-xs font-semibold text-white tabular-nums">
                +{gameCoins.toLocaleString()}
              </span>
            </Link>
          </div>

          {/* Solid White Primary CTA: Invite Friends (+100) */}
          <Link
            href="/invite"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full font-semibold"
            )}
          >
            <Share2 className="h-4 w-4" />
            <span>{t.home.inviteCta}</span>
          </Link>
        </CardContent>
      </Card>

      {/* Minimal 7-Day Activity Sparkline */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-white">
              {t.home.activityTitle}
            </CardTitle>
            <span className="text-xs text-neutral-400 tabular-nums">
              +{weekTotal.toLocaleString()} {t.home.activityTotalLabel}
            </span>
          </div>
        </CardHeader>
        <CardContent className="pt-1">
          <ActivitySparkline points={dailyActivity} />
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-neutral-500">
            <span>{dailyActivity[0]?.date.slice(5) ?? ""}</span>
            <span>
              {dailyActivity[dailyActivity.length - 1]?.date.slice(5) ?? ""}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Quick Links */}
      <div className="space-y-2.5">
        <Link
          href="/games"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "w-full justify-between px-4 border-[#F59E0B]/40 hover:border-[#F59E0B]"
          )}
        >
          <span className="flex items-center gap-2">
            <Gamepad2 className="h-4 w-4 text-[#F59E0B]" />
            <span>{t.home.gamesPill} — Card &amp; Board</span>
          </span>
          <ArrowRight className="h-4 w-4 text-neutral-400" />
        </Link>

        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/tasks"
            className={cn(buttonVariants({ variant: "outline" }), "w-full")}
          >
            <span>{t.home.exploreTasks}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/rewards"
            className={cn(buttonVariants({ variant: "outline" }), "w-full")}
          >
            <span>{t.home.browseRewards}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
