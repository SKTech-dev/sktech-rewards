"use client";

import { Coins, Crown } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function LeadersPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-white">
            {t.leaders.title}
          </h1>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {t.leaders.subtitle}
          </p>
        </div>
        <Badge>{t.leaders.badge}</Badge>
      </div>

      <Card>
        <CardContent className="p-0 divide-y divide-[#2A2A2A]">
          {t.leaders.sampleRows.map((row) => (
            <div
              key={row.rank}
              className="px-4 py-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-8 w-8 rounded-full border border-[#2A2A2A] bg-black flex items-center justify-center shrink-0">
                  {row.rank === 1 ? (
                    <Crown className="h-4 w-4 text-[#F59E0B]" />
                  ) : (
                    <span className="text-xs font-semibold text-neutral-400">
                      #{row.rank}
                    </span>
                  )}
                </div>
                <span className="text-sm font-medium text-white truncate">
                  {row.name}
                </span>
              </div>
              <Badge variant="coin">
                <Coins className="h-3 w-3" />
                <span>{row.coins}</span>
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      <p className="text-xs text-neutral-500 leading-relaxed">
        {t.leaders.emptyNote}
      </p>
    </div>
  );
}
