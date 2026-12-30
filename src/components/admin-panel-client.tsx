"use client";

import { useEffect, useState } from "react";
import { Check, Minus, Plus, ShieldCheck, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AdminTask {
  id: string;
  platform:
    | "facebook"
    | "youtube"
    | "tiktok"
    | "whatsapp"
    | "instagram"
    | "telegram";
  titleEn: string;
  titleSi: string;
  url: string;
  coinValue: number;
  secretCode: string;
  isActive: boolean;
  sortOrder: number;
}

interface PendingRedemption {
  id: string;
  coinCost: number;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  userName: string | null;
  userEmail: string;
  rewardTitleEn: string;
  rewardTitleSi: string;
  rewardCategory: string;
}

export function AdminPanelClient() {
  const [tasksList, setTasksList] = useState<AdminTask[]>([]);
  const [redemptionsList, setRedemptionsList] = useState<PendingRedemption[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [savingTaskId, setSavingTaskId] = useState<string | null>(null);
  const [savedTaskId, setSavedTaskId] = useState<string | null>(null);
  const [processingRedemptionId, setProcessingRedemptionId] = useState<
    string | null
  >(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/tasks", { cache: "no-store" }),
      fetch("/api/admin/redemptions", { cache: "no-store" }),
    ])
      .then(async ([tasksRes, redemptionsRes]) => {
        if (!active) return;
        if (!tasksRes.ok || !redemptionsRes.ok) {
          setErrorMessage("Unable to load admin data.");
          return;
        }
        const [tasksData, redemptionsData] = await Promise.all([
          tasksRes.json(),
          redemptionsRes.json(),
        ]);
        if (!active) return;
        setTasksList(tasksData.tasks ?? []);
        setRedemptionsList(redemptionsData.redemptions ?? []);
      })
      .catch(() => {
        if (active) setErrorMessage("Network error while loading admin data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function updateLocalTask(id: string, patch: Partial<AdminTask>) {
    setTasksList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  async function handleSaveTask(task: AdminTask) {
    setSavingTaskId(task.id);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/admin/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coinValue: task.coinValue,
          isActive: task.isActive,
          secretCode: task.secretCode,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setErrorMessage(data?.error ?? "Failed to update task.");
        return;
      }

      updateLocalTask(task.id, data.task);
      setSavedTaskId(task.id);
      window.setTimeout(() => {
        setSavedTaskId((curr) => (curr === task.id ? null : curr));
      }, 2000);
    } catch {
      setErrorMessage("Network error while saving task.");
    } finally {
      setSavingTaskId(null);
    }
  }

  async function handleRedemptionAction(
    id: string,
    status: "approved" | "rejected"
  ) {
    setProcessingRedemptionId(id);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/admin/redemptions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setErrorMessage(data?.error ?? "Failed to process redemption.");
        return;
      }

      setRedemptionsList((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setErrorMessage("Network error while updating redemption.");
    } finally {
      setProcessingRedemptionId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header with Emerald Live Dot */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            <h1 className="text-lg font-semibold tracking-tight text-white">
              Admin Panel · Live
            </h1>
          </div>
          <p className="text-xs text-neutral-400">
            Manage task payouts, secret codes, and pending redemptions.
          </p>
        </div>
        <ShieldCheck className="h-5 w-5 text-neutral-400" />
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-[#EF4444]/40 bg-[#141414] px-4 py-3 flex items-center justify-between gap-2 text-xs text-[#EF4444]"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tasks Control Section */}
      <div className="space-y-3">
        <h2 className="text-xs uppercase tracking-[0.16em] text-neutral-400">
          Social Tasks ({tasksList.length})
        </h2>

        {loading ? (
          <Card>
            <CardContent className="p-4 text-xs text-neutral-400">
              Loading tasks...
            </CardContent>
          </Card>
        ) : (
          tasksList.map((task) => {
            const isSaving = savingTaskId === task.id;
            const isSaved = savedTaskId === task.id;

            return (
              <Card key={task.id}>
                <CardContent className="p-4 space-y-3.5">
                  {/* Top Row: Platform + Title + Warm Gold Active Toggle */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-400">
                        {task.platform}
                      </span>
                      <p className="text-sm font-medium text-white truncate">
                        {task.titleEn}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={task.isActive}
                      aria-label={`Toggle ${task.titleEn} active`}
                      onClick={() =>
                        updateLocalTask(task.id, { isActive: !task.isActive })
                      }
                      className={cn(
                        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer",
                        task.isActive
                          ? "bg-[#F59E0B] border-[#F59E0B]"
                          : "bg-black border-[#2A2A2A]"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block h-4 w-4 rounded-full transition-transform",
                          task.isActive
                            ? "translate-x-5.5 bg-black"
                            : "translate-x-1 bg-neutral-400"
                        )}
                      />
                    </button>
                  </div>

                  {/* Coin Value Stepper */}
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-[#2A2A2A] bg-black px-3 py-2">
                    <span className="text-xs text-neutral-400">Coin Payout</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateLocalTask(task.id, {
                            coinValue: Math.max(10, task.coinValue - 10),
                          })
                        }
                        aria-label="Decrease coins"
                        className="h-7 w-7 rounded-md border border-[#2A2A2A] bg-[#141414] text-white flex items-center justify-center hover:bg-[#1E1E1E] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-12 text-center text-sm font-semibold text-[#F59E0B] tabular-nums">
                        +{task.coinValue}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateLocalTask(task.id, {
                            coinValue: task.coinValue + 10,
                          })
                        }
                        aria-label="Increase coins"
                        className="h-7 w-7 rounded-md border border-[#2A2A2A] bg-[#141414] text-white flex items-center justify-center hover:bg-[#1E1E1E] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Inline Rotate Code Input + Solid White Save Button */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={task.secretCode}
                      onChange={(e) =>
                        updateLocalTask(task.id, {
                          secretCode: e.target.value.toUpperCase(),
                        })
                      }
                      placeholder="Rotate Code"
                      className="flex-1 min-w-0 h-9 rounded-lg border border-[#2A2A2A] bg-black px-3 text-xs font-mono text-white placeholder:text-neutral-500 focus:outline-none focus:border-white"
                    />
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      disabled={isSaving}
                      onClick={() => handleSaveTask(task)}
                      className="shrink-0 font-semibold"
                    >
                      {isSaved ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#10B981]" />
                          <span>Saved</span>
                        </>
                      ) : isSaving ? (
                        "Saving..."
                      ) : (
                        "Save Changes"
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Compact Pending Redemptions Section */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Pending Redemptions</CardTitle>
            <Badge>{redemptionsList.length} pending</Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {loading ? (
            <p className="text-xs text-neutral-500 py-2">Loading...</p>
          ) : redemptionsList.length === 0 ? (
            <p className="text-xs text-neutral-400 py-2">
              No pending redemption requests.
            </p>
          ) : (
            <div className="divide-y divide-[#2A2A2A] border-t border-[#2A2A2A]">
              {redemptionsList.map((item) => {
                const busy = processingRedemptionId === item.id;
                return (
                  <div key={item.id} className="py-3 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {item.rewardTitleEn}
                        </p>
                        <p className="text-xs text-neutral-400 truncate">
                          {item.userName ?? item.userEmail} · {item.userEmail}
                        </p>
                      </div>
                      <Badge variant="coin" className="shrink-0 tabular-nums">
                        {item.coinCost}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          handleRedemptionAction(item.id, "approved")
                        }
                        className="w-full font-semibold"
                      >
                        Approve
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          handleRedemptionAction(item.id, "rejected")
                        }
                        className="w-full text-[#EF4444] border-[#EF4444]/30 hover:bg-[#EF4444]/10"
                      >
                        Reject & Refund
                      </Button>
                    </div>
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
