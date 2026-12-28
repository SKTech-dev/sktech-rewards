"use client";

import { Coins } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function TasksPage() {
  const { t } = useLanguage();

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
        <Badge>{t.tasks.badge}</Badge>
      </div>

      <div className="space-y-3">
        {t.tasks.items.map((task) => (
          <Card key={task.platform}>
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] uppercase tracking-wider text-neutral-400">
                    {task.platform}
                  </span>
                  <Badge variant="coin">
                    <Coins className="h-3 w-3" />
                    <span>+{task.coins}</span>
                  </Badge>
                </div>
                <p className="text-sm font-medium text-white truncate">
                  {task.title}
                </p>
              </div>
              <Button size="sm" disabled>
                {t.tasks.actionLabel}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
