"use client";

import { Coins } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function RewardsPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-white">
            {t.rewards.title}
          </h1>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {t.rewards.subtitle}
          </p>
        </div>
        <Badge>{t.rewards.badge}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {t.rewards.items.map((reward) => (
          <Card key={reward.title}>
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <span className="text-[11px] uppercase tracking-wider text-neutral-400">
                  {reward.category}
                </span>
                <p className="text-sm font-medium text-white">
                  {reward.title}
                </p>
                <Badge variant="coin">
                  <Coins className="h-3 w-3" />
                  <span>{reward.coins}</span>
                </Badge>
              </div>
              <Button size="sm" disabled>
                {t.rewards.redeemLabel}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
