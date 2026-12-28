"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Coins, Share2 } from "lucide-react";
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

export default function HomePage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">
          {t.home.eyebrow}
        </p>
      </div>

      {/* Wallet Preview Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-400">
              {t.home.balanceLabel}
            </span>
            <Badge variant="coin">
              <Coins className="h-3 w-3" />
              <span>0 {t.home.coinsUnit}</span>
            </Badge>
          </div>
          <div className="pt-2 flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tight text-white">
              0
            </span>
            <span className="text-sm font-medium text-[#F59E0B]">
              {t.home.coinsUnit}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Progress Bar — Reward Accent #F59E0B */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400">
                {t.home.tierProgressLabel}
              </span>
              <span className="text-neutral-300">
                {t.home.tierProgressMeta}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#2A2A2A] overflow-hidden">
              <div className="h-full w-2 rounded-full bg-[#F59E0B]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <Link
              href="/tasks"
              className={cn(buttonVariants({ variant: "default" }), "w-full")}
            >
              <span>{t.home.startEarning}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/rewards"
              className={cn(buttonVariants({ variant: "outline" }), "w-full")}
            >
              {t.home.viewRewards}
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Invite Friends Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t.home.inviteTitle}</CardTitle>
          <CardDescription>{t.home.inviteDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/invite"
            className={cn(buttonVariants({ variant: "outline" }), "w-full")}
          >
            <Share2 className="h-4 w-4" />
            <span>{t.home.inviteCta}</span>
          </Link>
        </CardContent>
      </Card>

      {/* Sprint Status Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>{t.home.comingSoonTitle}</CardTitle>
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" />
              <span>{t.home.verifiedBadge}</span>
            </Badge>
          </div>
          <CardDescription>{t.home.comingSoonDesc}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
