"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signIn, signOut, useSession } from "next-auth/react";
import {
  CheckSquare,
  Gift,
  Home,
  LogOut,
  Share2,
  Trophy,
  User,
} from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { maskReferralCode } from "@/lib/referral";
import { cn } from "@/lib/utils";

export function MobileShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { lang, toggleLang, t } = useLanguage();
  const { data: session, status } = useSession();
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuOpen = menuOpenPath === pathname;

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpenPath(null);
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [menuOpen]);

  const navItems = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/tasks", label: t.nav.tasks, icon: CheckSquare },
    { href: "/rewards", label: t.nav.rewards, icon: Gift },
    { href: "/leaders", label: t.nav.leaders, icon: Trophy },
  ];

  const user = session?.user;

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

          <div className="flex items-center gap-2" ref={menuRef}>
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
              onClick={() =>
                setMenuOpenPath((prev) => (prev === pathname ? null : pathname))
              }
              aria-label={t.header.profileLabel}
              aria-expanded={menuOpen}
              className="h-8 w-8 rounded-full border border-[#2A2A2A] bg-[#141414] text-white flex items-center justify-center overflow-hidden hover:bg-[#1E1E1E] transition-colors cursor-pointer"
            >
              {user?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name ?? "Profile"}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <User className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>

            {/* Profile Dropdown Sheet */}
            {menuOpen && (
              <div className="absolute right-4 top-13 w-72 rounded-xl border border-[#2A2A2A] bg-[#141414] p-4 z-40">
                {status === "loading" ? (
                  <p className="text-xs text-neutral-400 py-2">
                    {t.auth.loading}
                  </p>
                ) : user ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full border border-[#2A2A2A] bg-black overflow-hidden flex items-center justify-center shrink-0">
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
                        <p className="text-sm font-semibold text-white truncate">
                          {user.name ?? "SKTech Member"}
                        </p>
                        <p className="text-xs text-neutral-400 truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#2A2A2A] bg-black px-3 py-2 flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-wider text-neutral-400">
                        {t.auth.referralCodeLabel}
                      </span>
                      <span className="text-xs font-mono font-medium text-white">
                        {maskReferralCode(user.referralCode)}
                      </span>
                    </div>

                    <div className="space-y-2 pt-1">
                      <Link
                        href="/invite"
                        className="w-full h-9 px-3 rounded-lg bg-white text-black text-xs font-medium flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        <span>{t.auth.inviteFriends}</span>
                      </Link>
                      <Link
                        href="/profile"
                        className="w-full h-8 px-3 rounded-lg border border-[#2A2A2A] bg-black text-white text-xs font-medium flex items-center justify-center gap-2 hover:bg-[#1E1E1E] transition-colors"
                      >
                        <User className="h-3.5 w-3.5" />
                        <span>{t.auth.viewProfile}</span>
                      </Link>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => signOut({ callbackUrl: "/" })}
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>{t.auth.signOut}</span>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-white">
                        {t.auth.signedOutTitle}
                      </p>
                      <p className="text-xs text-neutral-400 leading-relaxed">
                        {t.auth.signedOutDesc}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="default"
                      size="default"
                      className="w-full"
                      onClick={() => signIn("google")}
                    >
                      {t.auth.continueWithGoogle}
                    </Button>
                  </div>
                )}
              </div>
            )}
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
