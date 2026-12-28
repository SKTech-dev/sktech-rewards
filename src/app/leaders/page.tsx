"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Coins, Crown } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface LeaderRow {
  rank: number;
  displayName: string;
  weeklyCoins: number;
  isMe: boolean;
}

interface LeadersResponse {
  weekStart: string;
  leaders: LeaderRow[];
  myRank?: number | null;
  myWeeklyCoins?: number;
}

export default function LeadersPage() {
  const { t } = useLanguage();
  const { status: sessionStatus } = useSession();

  const [data, setData] = useState<LeadersResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/leaders", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: LeadersResponse | null) => {
        if (active && json) {
          setData(json);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sessionStatus]);

  const leaders = data?.leaders ?? [];
  const topThree = leaders.slice(0, 3);
  const rest = leaders.slice(3, 10);
  const isSignedIn = sessionStatus === "authenticated";

  return (
    <div className={cn("space-y-4", isSignedIn && "pb-14")}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-white">
            {t.leaders.title}
          </h1>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {t.leaders.subtitle}
          </p>
        </div>
        <Badge className="shrink-0">{t.leaders.badge}</Badge>
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-6 text-xs text-neutral-400">
            {t.leaders.loading}
          </CardContent>
        </Card>
      ) : leaders.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-xs text-neutral-400 leading-relaxed">
            {t.leaders.emptyNote}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Top 3 Podium Rows */}
          <div className="space-y-2.5">
            {topThree.map((row) => {
              const isFirst = row.rank === 1;
              return (
                <Card
                  key={row.rank}
                  className={cn(
                    isFirst && "border-[#F59E0B]/40",
                    row.isMe && !isFirst && "border-white/40"
                  )}
                >
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={cn(
                          "h-9 w-9 rounded-full border bg-black flex items-center justify-center shrink-0",
                          isFirst ? "border-[#F59E0B]/50" : "border-[#2A2A2A]"
                        )}
                      >
                        {isFirst ? (
                          <Crown className="h-4 w-4 text-[#F59E0B]" />
                        ) : (
                          <span className="text-xs font-semibold text-white">
                            #{row.rank}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex items-center gap-2">
                        <span
                          className={cn(
                            "text-sm truncate",
                            isFirst
                              ? "font-semibold text-white"
                              : "font-medium text-white"
                          )}
                        >
                          {row.displayName}
                        </span>
                        {row.isMe && (
                          <Badge className="text-[10px] py-0 px-1.5">
                            {t.leaders.youTag}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                      <Coins className="h-3.5 w-3.5 text-[#F59E0B]" />
                      <span
                        className={cn(
                          "text-sm font-semibold",
                          isFirst ? "text-[#F59E0B]" : "text-white"
                        )}
                      >
                        {row.weeklyCoins.toLocaleString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* #4 - #10 List Rows */}
          {rest.length > 0 && (
            <Card>
              <CardContent className="p-0 divide-y divide-[#2A2A2A]">
                {rest.map((row) => (
                  <div
                    key={row.rank}
                    className={cn(
                      "px-4 py-3 flex items-center justify-between gap-3",
                      row.isMe && "bg-white/5"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 text-xs font-medium text-neutral-400 tabular-nums shrink-0">
                        #{row.rank}
                      </span>
                      <span className="text-sm text-white truncate">
                        {row.displayName}
                      </span>
                      {row.isMe && (
                        <Badge className="text-[10px] py-0 px-1.5">
                          {t.leaders.youTag}
                        </Badge>
                      )}
                    </div>

                    <span className="text-xs font-semibold text-neutral-200 tabular-nums shrink-0">
                      {row.weeklyCoins.toLocaleString()} {t.leaders.coinsUnit}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Sticky Bottom Bar Above Nav for Signed-In Users */}
      {isSignedIn && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-md z-20 px-4 pb-2.5 pointer-events-none">
          <div className="pointer-events-auto rounded-xl border border-[#2A2A2A] bg-[#141414] px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-neutral-400">{t.leaders.yourRankLabel}:</span>
              <span className="font-semibold text-white tabular-nums">
                {data?.myRank ? `#${data.myRank}` : t.leaders.unranked}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B] tabular-nums">
              <Coins className="h-3.5 w-3.5" />
              <span>
                {(data?.myWeeklyCoins ?? 0).toLocaleString()}{" "}
                {t.leaders.coinsUnit}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
