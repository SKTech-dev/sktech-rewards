"use client";

import { useCallback, useEffect, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  Coins,
  ExternalLink,
  MessageCircle,
  Play,
  Send,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type TaskPlatform =
  | "facebook"
  | "youtube"
  | "tiktok"
  | "whatsapp"
  | "instagram"
  | "telegram";

interface TaskItem {
  id: string;
  platform: TaskPlatform;
  titleEn: string;
  titleSi: string;
  url: string;
  coinValue: number;
  sortOrder: number;
  completed: boolean;
}

interface SuccessBannerState {
  coinsAwarded: number;
  referralBonusUnlocked: boolean;
  referralBonusCoins: number;
}

function PlatformIcon({ platform }: { platform: TaskPlatform }) {
  switch (platform) {
    case "youtube":
      return <Play className="h-4 w-4 text-white" strokeWidth={1.75} />;
    case "whatsapp":
      return <MessageCircle className="h-4 w-4 text-white" strokeWidth={1.75} />;
    case "tiktok":
      return <Sparkles className="h-4 w-4 text-white" strokeWidth={1.75} />;
    case "instagram":
      return <Camera className="h-4 w-4 text-white" strokeWidth={1.75} />;
    case "telegram":
      return <Send className="h-4 w-4 text-white" strokeWidth={1.75} />;
    case "facebook":
    default:
      return <Share2 className="h-4 w-4 text-white" strokeWidth={1.75} />;
  }
}

export default function TasksPage() {
  const { lang, t } = useLanguage();
  const { status: sessionStatus } = useSession();

  const [tasksList, setTasksList] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [codeInputs, setCodeInputs] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [inlineErrors, setInlineErrors] = useState<Record<string, string>>({});
  const [signInPromptTaskId, setSignInPromptTaskId] = useState<string | null>(
    null
  );
  const [successBanner, setSuccessBanner] = useState<SuccessBannerState | null>(
    null
  );

  const loadTasks = useCallback(async () => {
    try {
      const res = await fetch("/api/tasks", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.tasks)) {
        setTasksList(data.tasks);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks, sessionStatus]);

  useEffect(() => {
    if (!successBanner) return;
    const timer = window.setTimeout(() => setSuccessBanner(null), 6000);
    return () => window.clearTimeout(timer);
  }, [successBanner]);

  function handleToggleCard(task: TaskItem) {
    if (task.completed) return;
    setExpandedTaskId((prev) => (prev === task.id ? null : task.id));
    setSignInPromptTaskId(null);
  }

  async function handleVerify(task: TaskItem) {
    if (task.completed) return;

    // Signed-out user clicking Verify -> gently prompt Google Sign-In
    if (sessionStatus !== "authenticated") {
      setSignInPromptTaskId(task.id);
      return;
    }

    const rawCode = (codeInputs[task.id] ?? "").trim();
    if (!rawCode) {
      setInlineErrors((prev) => ({
        ...prev,
        [task.id]:
          lang === "si"
            ? "කරුණාකර රහස් කේතය ඇතුළත් කරන්න."
            : "Please enter the secret code.",
      }));
      return;
    }

    setSubmittingId(task.id);
    setInlineErrors((prev) => {
      const next = { ...prev };
      delete next[task.id];
      return next;
    });

    try {
      const res = await fetch("/api/tasks/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: task.id,
          code: rawCode,
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.status === 401) {
        setSignInPromptTaskId(task.id);
        return;
      }

      if (!res.ok || !data?.ok) {
        const message =
          (lang === "si" ? data?.errorSi : data?.errorEn) ??
          data?.error ??
          (lang === "si"
            ? "වැරදි රහස් කේතයකි."
            : "Invalid secret code. Please try again.");

        if (res.status === 409) {
          setTasksList((prev) =>
            prev.map((item) =>
              item.id === task.id ? { ...item, completed: true } : item
            )
          );
          setExpandedTaskId(null);
        }

        setInlineErrors((prev) => ({
          ...prev,
          [task.id]: message,
        }));
        return;
      }

      // Mark task verified & collapse card
      setTasksList((prev) =>
        prev.map((item) =>
          item.id === task.id ? { ...item, completed: true } : item
        )
      );
      setExpandedTaskId(null);
      setCodeInputs((prev) => ({ ...prev, [task.id]: "" }));
      setSuccessBanner({
        coinsAwarded: data.coinsAwarded ?? task.coinValue,
        referralBonusUnlocked: Boolean(data.referralBonusUnlocked),
        referralBonusCoins: data.referralBonusCoins ?? 100,
      });
    } catch {
      setInlineErrors((prev) => ({
        ...prev,
        [task.id]:
          lang === "si"
            ? "සම්බන්ධතාවය අසාර්ථකයි. නැවත උත්සාහ කරන්න."
            : "Network error. Please try again.",
      }));
    } finally {
      setSubmittingId(null);
    }
  }

  const completedCount = tasksList.filter((item) => item.completed).length;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-white">
            {t.tasks.title}
          </h1>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {t.tasks.subtitle}
          </p>
        </div>
        {!loading && tasksList.length > 0 && (
          <Badge className="shrink-0">
            {t.tasks.completedSummary
              .replace("{done}", String(completedCount))
              .replace("{total}", String(tasksList.length))}
          </Badge>
        )}
      </div>

      {/* Emerald Success Toast / Banner */}
      {successBanner && (
        <div
          role="status"
          className="rounded-xl border border-[#10B981]/40 bg-[#141414] px-4 py-3 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <CheckCircle2 className="h-4 w-4 text-[#10B981] mt-0.5 shrink-0" />
            <div className="space-y-1 text-xs">
              <p className="font-medium text-white">
                {t.tasks.earnedToast.replace(
                  "{coins}",
                  String(successBanner.coinsAwarded)
                )}
              </p>
              {successBanner.referralBonusUnlocked && (
                <p className="text-[#10B981]">
                  {t.tasks.referralUnlockedToast.replace(
                    "{bonus}",
                    String(successBanner.referralBonusCoins)
                  )}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSuccessBanner(null)}
            aria-label="Dismiss"
            className="text-neutral-500 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Task List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((skeleton) => (
            <Card key={skeleton}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-3 w-20 rounded bg-[#2A2A2A]" />
                  <div className="h-4 w-44 rounded bg-[#2A2A2A]" />
                </div>
                <div className="h-6 w-20 rounded-full bg-[#2A2A2A]" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : tasksList.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-xs text-neutral-400">
            {t.tasks.empty}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tasksList.map((task) => {
            const isExpanded = expandedTaskId === task.id && !task.completed;
            const title = lang === "si" ? task.titleSi : task.titleEn;
            const platformLabel = t.tasks.platforms[task.platform];
            const errorMsg = inlineErrors[task.id];
            const isSubmitting = submittingId === task.id;
            const showSignInPrompt = signInPromptTaskId === task.id;

            return (
              <Card
                key={task.id}
                className={cn(
                  "overflow-hidden transition-colors",
                  isExpanded && "border-neutral-600"
                )}
              >
                {/* Card Summary Row */}
                <button
                  type="button"
                  onClick={() => handleToggleCard(task)}
                  disabled={task.completed}
                  aria-expanded={isExpanded}
                  className={cn(
                    "w-full p-4 flex items-center justify-between gap-3 text-left transition-colors",
                    task.completed
                      ? "cursor-default opacity-80"
                      : "cursor-pointer hover:bg-[#191919]"
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-lg border border-[#2A2A2A] bg-black flex items-center justify-center shrink-0">
                      <PlatformIcon platform={task.platform} />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <span className="block text-[11px] uppercase tracking-wider text-neutral-400">
                        {platformLabel}
                      </span>
                      <p className="text-sm font-medium text-white truncate">
                        {title}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {task.completed ? (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{t.tasks.verified}</span>
                      </Badge>
                    ) : (
                      <>
                        <Badge variant="coin">
                          <Coins className="h-3 w-3" />
                          <span>
                            +{task.coinValue} {t.tasks.coinsUnit}
                          </span>
                        </Badge>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-neutral-500 transition-transform duration-200",
                            isExpanded && "rotate-180 text-white"
                          )}
                        />
                      </>
                    )}
                  </div>
                </button>

                {/* Inline Expanded Verification Panel */}
                {isExpanded && (
                  <div className="border-t border-[#2A2A2A] bg-black/50 px-4 py-4 space-y-3">
                    <a
                      href={task.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-9 px-3 rounded-lg border border-[#2A2A2A] bg-[#141414] text-xs font-medium text-white flex items-center justify-between hover:bg-[#1E1E1E] transition-colors"
                    >
                      <span>
                        {t.tasks.openPlatform} {platformLabel}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-neutral-400" />
                    </a>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleVerify(task);
                      }}
                      className="space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={codeInputs[task.id] ?? ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCodeInputs((prev) => ({
                              ...prev,
                              [task.id]: val,
                            }));
                            if (inlineErrors[task.id]) {
                              setInlineErrors((prev) => {
                                const next = { ...prev };
                                delete next[task.id];
                                return next;
                              });
                            }
                          }}
                          placeholder={t.tasks.codePlaceholder}
                          autoComplete="off"
                          autoCapitalize="characters"
                          disabled={isSubmitting}
                          className="flex-1 min-w-0 h-10 rounded-lg border border-[#2A2A2A] bg-black px-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white transition-colors"
                        />
                        <Button
                          type="submit"
                          variant="default"
                          size="default"
                          disabled={isSubmitting}
                          className="shrink-0 font-semibold"
                        >
                          {isSubmitting ? t.tasks.verifying : t.tasks.verify}
                        </Button>
                      </div>

                      {errorMsg && (
                        <p
                          role="alert"
                          className="text-xs text-[#EF4444] leading-relaxed"
                        >
                          {errorMsg}
                        </p>
                      )}
                    </form>

                    {showSignInPrompt && (
                      <div className="rounded-lg border border-[#2A2A2A] bg-[#141414] p-3 space-y-2.5">
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold text-white">
                            {t.tasks.signInToClaimTitle}
                          </p>
                          <p className="text-[11px] text-neutral-400 leading-relaxed">
                            {t.tasks.signInToClaimDesc}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="default"
                          size="sm"
                          className="w-full"
                          onClick={() =>
                            signIn("google", { callbackUrl: "/tasks" })
                          }
                        >
                          {t.auth.continueWithGoogle}
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
