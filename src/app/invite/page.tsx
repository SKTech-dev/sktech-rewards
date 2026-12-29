"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { signIn, useSession } from "next-auth/react";
import QRCode from "qrcode";
import { Check, Copy, MessageCircle, Users } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ReferralRow {
  id: string;
  maskedName: string;
  status: "pending" | "rewarded";
  createdAt: string;
}

export default function InvitePage() {
  const { t } = useLanguage();
  const { data: session, status } = useSession();
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => ""
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [referralsList, setReferralsList] = useState<ReferralRow[]>([]);
  const [fetchedReferrals, setFetchedReferrals] = useState(false);

  const referralCode = session?.user?.referralCode ?? "";
  const inviteUrl =
    origin && referralCode ? `${origin}/?ref=${referralCode}` : "";

  useEffect(() => {
    if (!inviteUrl) return;
    let active = true;
    QRCode.toDataURL(inviteUrl, {
      width: 220,
      margin: 2,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [inviteUrl]);

  useEffect(() => {
    if (status !== "authenticated") return;
    let active = true;
    fetch("/api/referrals")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.referrals) {
          setReferralsList(data.referrals);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setFetchedReferrals(true);
      });
    return () => {
      active = false;
    };
  }, [status]);

  const loadingList = status === "authenticated" && !fetchedReferrals;

  async function handleCopy() {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  function handleWhatsAppShare() {
    if (!inviteUrl) return;
    const message = `${t.invite.whatsappMessage} ${inviteUrl}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-white">
          {t.invite.title}
        </h1>
        <p className="text-xs text-neutral-400 leading-relaxed">
          {t.invite.subtitle}
        </p>
      </div>

      {status === "loading" ? (
        <Card>
          <CardContent className="p-6 text-xs text-neutral-400">
            {t.auth.loading}
          </CardContent>
        </Card>
      ) : !session?.user ? (
        <Card>
          <CardHeader>
            <CardTitle>{t.auth.signedOutTitle}</CardTitle>
            <CardDescription>{t.invite.signInPrompt}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="default"
              className="w-full"
              onClick={() => signIn("google", { callbackUrl: "/invite" })}
            >
              {t.auth.continueWithGoogle}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Invite Link & QR Card */}
          <Card>
            <CardContent className="p-4 space-y-4">
              {/* Monochrome QR Code */}
              <div className="flex flex-col items-center gap-2.5 pt-1">
                <div className="rounded-xl bg-white p-3 border border-[#2A2A2A]">
                  {qrDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrDataUrl}
                      alt="Invite QR Code"
                      width={196}
                      height={196}
                      className="block h-49 w-49"
                    />
                  ) : (
                    <div className="h-49 w-49 bg-neutral-100" />
                  )}
                </div>
                <span className="text-[11px] uppercase tracking-[0.16em] text-neutral-400">
                  {t.invite.qrLabel}
                </span>
              </div>

              {/* Unique Invite Link + Copy */}
              <div className="space-y-1.5">
                <label className="text-xs text-neutral-400">
                  {t.invite.linkLabel}
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 min-w-0 rounded-lg border border-[#2A2A2A] bg-black px-3 py-2.5">
                    <p className="text-xs font-mono text-white truncate">
                      {inviteUrl || "..."}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    onClick={handleCopy}
                    disabled={!inviteUrl}
                    className="shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-[#10B981]" />
                        <span>{t.invite.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>{t.invite.copy}</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Bold White Share on WhatsApp CTA */}
              <Button
                type="button"
                variant="default"
                size="lg"
                className="w-full font-semibold"
                onClick={handleWhatsAppShare}
                disabled={!inviteUrl}
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t.invite.shareWhatsApp}</span>
              </Button>
            </CardContent>
          </Card>

          {/* Referred Friends Summary */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-neutral-400" />
                  <CardTitle className="text-sm">
                    {t.invite.friendsTitle}
                  </CardTitle>
                </div>
                <Badge>
                  {referralsList.length} {t.invite.friendsCount}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingList ? (
                <p className="text-xs text-neutral-500 py-2">
                  {t.auth.loading}
                </p>
              ) : referralsList.length === 0 ? (
                <p className="text-xs text-neutral-400 leading-relaxed py-1">
                  {t.invite.noFriends}
                </p>
              ) : (
                <div className="divide-y divide-[#2A2A2A] border-t border-[#2A2A2A]">
                  {referralsList.map((ref) => (
                    <div
                      key={ref.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <span className="text-sm text-white truncate">
                        {ref.maskedName}
                      </span>
                      {ref.status === "rewarded" ? (
                        <Badge variant="success">
                          {t.invite.statusVerified}
                        </Badge>
                      ) : (
                        <Badge>{t.invite.statusPending}</Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
