import type { Metadata, Viewport } from "next";
import {
  Noto_Sans_Sinhala,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { LanguageProvider } from "@/components/language-provider";
import { MobileShell } from "@/components/mobile-shell";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["500", "600", "700"],
});

const notoSansSinhala = Noto_Sans_Sinhala({
  variable: "--font-noto-sinhala",
  subsets: ["sinhala"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "SKTech Rewards",
  description:
    "Mobile-first rewards hub for S.K.Tech Sri Lanka — earn coins, climb the leaderboard, and redeem exclusive rewards.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black",
    title: "SKTech Rewards",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${playfairDisplay.variable} ${notoSansSinhala.variable} h-full bg-black`}
    >
      <body className="min-h-full bg-black text-white antialiased">
        <LanguageProvider>
          <MobileShell>{children}</MobileShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
