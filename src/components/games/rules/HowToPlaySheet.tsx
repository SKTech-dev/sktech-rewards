"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, X } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { getGameRuleDoc } from "@/lib/games/rules-docs";
import { GameRulesView } from "./GameRulesView";

interface HowToPlaySheetProps {
  gameId: string;
  open: boolean;
  onClose: () => void;
}

export function HowToPlaySheet({
  gameId,
  open,
  onClose,
}: HowToPlaySheetProps) {
  const { lang } = useLanguage();
  const isSi = lang === "si";
  const doc = getGameRuleDoc(gameId);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!doc) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={isSi ? "ක්‍රීඩා නීති" : "How to Play"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-[2px] flex items-end justify-center"
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[85vh] rounded-t-2xl border-t border-x border-[#2A2A2A] bg-black flex flex-col overflow-hidden"
          >
            {/* Sheet Header */}
            <div className="px-4 py-3 border-b border-[#2A2A2A] bg-[#141414] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <BookOpen className="h-4 w-4 text-[#F59E0B]" />
                <span>
                  {isSi ? "නීති මාර්ගෝපදේශය" : "Quick Rules Guide"}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close rules"
                className="h-7 w-7 rounded-lg border border-[#2A2A2A] bg-black text-neutral-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Rules Content */}
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <GameRulesView doc={doc} compact />
            </div>

            {/* Bottom Close Action (Match State Stays Intact) */}
            <div className="p-3 border-t border-[#2A2A2A] bg-[#141414] shrink-0">
              <Button
                type="button"
                variant="default"
                size="default"
                className="w-full font-semibold"
                onClick={onClose}
              >
                {isSi ? "තරඟයට ආපසු යන්න" : "Got It — Back to Table"}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
