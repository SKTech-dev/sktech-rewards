"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";
import { History, LogOut, Share2, User } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { maskReferralCode } from "@/lib/referral";
import { cn } from "@/lib/utils";

interface TransactionRow {
  id: string;
  source: "task" | "referral" | "game" | "redeem" | "admin";
  amount: number;
  labelEn: string;
  labelSi: string;
  createdAt: string;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-LK", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export default function ProfilePage() {
  const { lang, t } = useLanguage();
  const { data: session, status } = useSession();
  const user = session?.user;

  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [fetchedHistory, setFetchedHistory] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") {
      return;
    }

    let active = true;
    fetch("/api/wallet/transactions", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.transactions)) {
          setTransactions(data.transactions);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setFetchedHistory(true);
      });

    return () => {
      active = false;
    };
  }, [status]);

  const loadingHistory = status === "authenticated" && !fetchedHistory;

  if (status === "loading") {
    return (
      <Card>
        <CardContent className="p-6 text-xs text-neutral-400">
          {t.auth.loading}
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t.auth.signedOutTitle}</CardTitle>
          <CardDescription>{t.auth.signedOutDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            variant="default"
            className="w-full"
            onClick={() => signIn("google", { callbackUrl: "/profile" })}
          >
            {t.auth.continueWithGoogle}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-full border border-[#2A2A2A] bg-black overflow-hidden flex items-center justify-center shrink-0">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name ?? "User"}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <User className="h-5 w-5 text-white" />
              )}
            </div>
            <div className="min-w-0">
              <CardTitle className="truncate">
                {user.name ?? "SKTech Member"}
              </CardTitle>
              <CardDescription className="truncate mt-1">
                {user.email}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="rounded-lg border border-[#2A2A2A] bg-black px-3.5 py-2.5 flex items-center justify-between">
            <span className="text-xs text-neutral-400">
              {t.auth.referralCodeLabel}
            </span>
            <span className="text-xs font-mono font-semibold text-white">
              {maskReferralCode(user.referralCode)}
            </span>
          </div>

          <Link
            href="/invite"
            className={cn(buttonVariants({ variant: "default" }), "w-full")}
          >
            <Share2 className="h-4 w-4" />
            <span>{t.auth.inviteFriends}</span>
          </Link>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="h-4 w-4" />
            <span>{t.auth.signOut}</span>
          </Button>
        </CardContent>
      </Card>

      {/* Personal Transaction History (UC-12) */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-neutral-400" />
            <CardTitle className="text-sm">{t.auth.historyTitle}</CardTitle>
          </div>
          <CardDescription>{t.auth.historySubtitle}</CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          {loadingHistory ? (
            <p className="text-xs text-neutral-500 py-2">{t.auth.loading}</p>
          ) : transactions.length === 0 ? (
            <p className="text-xs text-neutral-400 leading-relaxed py-2">
              {t.auth.noTransactions}
            </p>
          ) : (
            <div className="divide-y divide-[#2A2A2A] border-t border-[#2A2A2A]">
              {transactions.map((tx) => {
                const isCredit = tx.amount >= 0;
                const label = lang === "si" ? tx.labelSi : tx.labelEn;
                return (
                  <div
                    key={tx.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm text-white truncate">{label}</p>
                      <p className="text-[11px] text-neutral-500">
                        {formatDateTime(tx.createdAt)}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "text-sm font-semibold tabular-nums shrink-0",
                        isCredit ? "text-[#10B981]" : "text-[#EF4444]"
                      )}
                    >
                      {isCredit ? `+${tx.amount}` : tx.amount}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
