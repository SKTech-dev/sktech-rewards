"use client";

import { useCallback, useEffect, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { CheckCircle2, Coins, X } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type RewardCategory = "vouchers" | "digital" | "passes";
type FilterCategory = "all" | RewardCategory;

interface RewardItem {
  id: string;
  titleEn: string;
  titleSi: string;
  category: RewardCategory;
  coinCost: number;
  stock: number | null;
}

export default function RewardsPage() {
  const { lang, t } = useLanguage();
  const { status: sessionStatus } = useSession();

  const [rewardsList, setRewardsList] = useState<RewardItem[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterCategory>("all");
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const loadRewards = useCallback(async () => {
    try {
      const res = await fetch("/api/rewards", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.rewards)) {
        setRewardsList(data.rewards);
      }
      setBalance(typeof data?.balance === "number" ? data.balance : null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRewards();
  }, [loadRewards, sessionStatus]);

  useEffect(() => {
    if (!successBanner) return;
    const timer = window.setTimeout(() => setSuccessBanner(null), 5000);
    return () => window.clearTimeout(timer);
  }, [successBanner]);

  async function handleClaim(reward: RewardItem) {
    setErrorBanner(null);
    setSuccessBanner(null);

    if (sessionStatus !== "authenticated") {
      signIn("google", { callbackUrl: "/rewards" });
      return;
    }

    setClaimingId(reward.id);
    try {
      const res = await fetch("/api/rewards/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rewardId: reward.id }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.ok) {
        const msg =
          (lang === "si" ? data?.errorSi : data?.errorEn) ??
          data?.error ??
          (lang === "si"
            ? "ත්‍යාගය ලබා ගත නොහැක."
            : "Unable to claim reward.");
        setErrorBanner(msg);
        return;
      }

      if (typeof data.newBalance === "number") {
        setBalance(data.newBalance);
      }
      setRewardsList((prev) =>
        prev.map((item) =>
          item.id === reward.id
            ? {
                ...item,
                stock:
                  data.remainingStock !== undefined
                    ? data.remainingStock
                    : item.stock,
              }
            : item
        )
      );
      setSuccessBanner(t.rewards.claimedSuccess);
    } catch {
      setErrorBanner(
        lang === "si"
          ? "සම්බන්ධතාවය අසාර්ථකයි. නැවත උත්සාහ කරන්න."
          : "Network error. Please try again."
      );
    } finally {
      setClaimingId(null);
    }
  }

  const tabs: { key: FilterCategory; label: string }[] = [
    { key: "all", label: t.rewards.tabs.all },
    { key: "vouchers", label: t.rewards.tabs.vouchers },
    { key: "digital", label: t.rewards.tabs.digital },
    { key: "passes", label: t.rewards.tabs.passes },
  ];

  const filteredRewards =
    filter === "all"
      ? rewardsList
      : rewardsList.filter((item) => item.category === filter);

  return (
    <div className="space-y-4">
      {/* Header + Live Gold Balance Pill */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-white">
            {t.rewards.title}
          </h1>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {t.rewards.subtitle}
          </p>
        </div>

        {balance !== null && (
          <Badge variant="coin" className="shrink-0 py-1 px-3 tabular-nums">
            <Coins className="h-3.5 w-3.5" />
            <span>
              {balance.toLocaleString()} {t.rewards.coinsUnit}
            </span>
          </Badge>
        )}
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={cn(
                "h-8 px-3.5 rounded-full text-xs font-medium border transition-colors shrink-0 cursor-pointer",
                active
                  ? "bg-white text-black border-white"
                  : "bg-[#141414] text-neutral-400 border-[#2A2A2A] hover:text-white"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Feedback Banners */}
      {successBanner && (
        <div
          role="status"
          className="rounded-xl border border-[#10B981]/40 bg-[#141414] px-4 py-3 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs text-white">
            <CheckCircle2 className="h-4 w-4 text-[#10B981] mt-0.5 shrink-0" />
            <span>{successBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessBanner(null)}
            className="text-neutral-500 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {errorBanner && (
        <div
          role="alert"
          className="rounded-xl border border-[#EF4444]/40 bg-[#141414] px-4 py-3 flex items-start justify-between gap-3"
        >
          <span className="text-xs text-[#EF4444]">{errorBanner}</span>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="text-neutral-500 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Signed-out Prompt */}
      {sessionStatus === "unauthenticated" && (
        <Card>
          <CardContent className="p-3.5 flex items-center justify-between gap-3">
            <p className="text-xs text-neutral-400 leading-relaxed">
              {t.rewards.signInPrompt}
            </p>
            <Button
              type="button"
              size="sm"
              className="shrink-0"
              onClick={() => signIn("google", { callbackUrl: "/rewards" })}
            >
              {t.auth.continueWithGoogle}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* 2-Column Rewards Grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((n) => (
            <Card key={n}>
              <CardContent className="p-4 space-y-3">
                <div className="h-3 w-14 rounded bg-[#2A2A2A]" />
                <div className="h-8 w-full rounded bg-[#2A2A2A]" />
                <div className="h-9 w-full rounded-lg bg-[#2A2A2A]" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredRewards.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-xs text-neutral-400">
            {t.rewards.empty}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filteredRewards.map((reward) => {
            const title = lang === "si" ? reward.titleSi : reward.titleEn;
            const outOfStock = reward.stock !== null && reward.stock <= 0;
            const insufficient =
              balance !== null && balance < reward.coinCost;
            const isClaiming = claimingId === reward.id;
            const disabled =
              isClaiming ||
              outOfStock ||
              (sessionStatus === "authenticated" && insufficient);

            let buttonLabel: string = t.rewards.claim;
            if (isClaiming) buttonLabel = t.rewards.claiming;
            else if (outOfStock) buttonLabel = t.rewards.outOfStock;
            else if (sessionStatus === "authenticated" && insufficient) {
              buttonLabel = t.rewards.needMore;
            }

            return (
              <Card key={reward.id} className="flex flex-col">
                <CardContent className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-400">
                        {t.rewards.tabs[reward.category]}
                      </span>
                      <span className="text-[10px] text-neutral-500">
                        {reward.stock === null
                          ? t.rewards.unlimited
                          : t.rewards.stockLeft.replace(
                              "{count}",
                              String(reward.stock)
                            )}
                      </span>
                    </div>

                    <p className="text-sm font-medium text-white leading-snug min-h-10">
                      {title}
                    </p>

                    <div className="flex items-center gap-1 text-xs font-semibold text-[#F59E0B] tabular-nums">
                      <Coins className="h-3.5 w-3.5" />
                      <span>
                        {reward.coinCost.toLocaleString()} {t.rewards.coinsUnit}
                      </span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    disabled={disabled}
                    onClick={() => handleClaim(reward)}
                    className="w-full font-semibold"
                  >
                    {buttonLabel}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
