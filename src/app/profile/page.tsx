"use client";

import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";
import { LogOut, Share2, User } from "lucide-react";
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

export default function ProfilePage() {
  const { t } = useLanguage();
  const { data: session, status } = useSession();
  const user = session?.user;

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
            onClick={() => signIn("google", { callbackUrl: "/" })}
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
    </div>
  );
}
