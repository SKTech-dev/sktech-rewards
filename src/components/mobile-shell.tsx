"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckSquare, Gift, Home, Trophy, User } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";

export function MobileShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { lang, toggleLang, t } = useLanguage();

  const navItems = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/tasks", label: t.nav.tasks, icon: CheckSquare },
    { href: "/rewards", label: t.nav.rewards, icon: Gift },
    { href: "/leaders", label: t.nav.leaders, icon: Trophy },
  ];

  return (
    <div className="min-h-screen w-full bg-black text-white">
      <div className="max-w-md mx-auto min-h-screen bg-black text-white flex flex-col relative">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-black border-b border-[#2A2A2A]">
          <Link
            href="/"
            className="flex items-baseline select-none text-xl leading-none tracking-tight"
            aria-label="SKTech Home"
          >
            <span className="font-sans font-bold text-white tracking-tight">
              SK
            </span>
            <span className="font-serif italic font-medium text-white">
              Tech
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={t.header.switchLang}
              className="h-8 px-2.5 rounded-lg border border-[#2A2A2A] bg-[#141414] text-xs font-medium text-white flex items-center gap-1.5 hover:bg-[#1E1E1E] transition-colors cursor-pointer"
            >
              <span
                className={cn(
                  lang === "si" ? "text-white font-semibold" : "text-neutral-500"
                )}
              >
                සිං
              </span>
              <span className="text-[#2A2A2A]">/</span>
              <span
                className={cn(
                  lang === "en" ? "text-white font-semibold" : "text-neutral-500"
                )}
              >
                EN
              </span>
            </button>

            <button
              type="button"
              aria-label={t.header.profileLabel}
              className="h-8 w-8 rounded-full border border-[#2A2A2A] bg-[#141414] text-white flex items-center justify-center hover:bg-[#1E1E1E] transition-colors cursor-pointer"
            >
              <User className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 pt-5 pb-24">{children}</main>

        {/* Public Bottom Navigation (4 Tabs ONLY) */}
        <nav
          aria-label="Primary Navigation"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-black border-t border-[#2A2A2A]"
        >
          <div className="grid grid-cols-4 h-16">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 transition-colors",
                    isActive
                      ? "text-white"
                      : "text-neutral-500 hover:text-neutral-300"
                  )}
                >
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={isActive ? 2.25 : 1.75}
                  />
                  <span
                    className={cn(
                      "text-[11px] leading-none",
                      isActive ? "font-semibold text-white" : "font-normal"
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
