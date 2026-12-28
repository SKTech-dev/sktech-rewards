export type Language = "en" | "si";

export const translations = {
  en: {
    nav: {
      home: "Home",
      tasks: "Tasks",
      rewards: "Rewards",
      leaders: "Leaders",
    },
    header: {
      profileLabel: "Profile",
      switchLang: "Switch to Sinhala",
    },
    home: {
      eyebrow: "S.K.Tech Rewards Hub",
      balanceLabel: "Available Balance",
      coinsUnit: "Coins",
      tierProgressLabel: "Monthly Milestone",
      tierProgressMeta: "0 / 500 coins",
      startEarning: "Explore Tasks",
      viewRewards: "Browse Rewards",
      comingSoonTitle: "Foundation Ready",
      comingSoonDesc:
        "Authentication, live wallet ledger, and task verification will connect in the next sprint.",
      verifiedBadge: "Standard PostgreSQL Ready",
    },
    tasks: {
      title: "Earn Coins",
      subtitle: "Complete official S.K.Tech social actions and verify with secret codes.",
      badge: "4 Tasks Seeded",
      actionLabel: "Verify Soon",
      items: [
        { platform: "Facebook", title: "Follow S.K.Tech on Facebook", coins: 50 },
        { platform: "YouTube", title: "Subscribe to S.K.Tech YouTube", coins: 80 },
        { platform: "TikTok", title: "Follow S.K.Tech on TikTok", coins: 100 },
        { platform: "WhatsApp", title: "Join S.K.Tech WhatsApp Channel", coins: 40 },
      ],
    },
    rewards: {
      title: "Rewards Catalog",
      subtitle: "Redeem your earned coins for vouchers, digital packs, and exclusive passes.",
      badge: "4 Rewards Seeded",
      redeemLabel: "Coming Soon",
      items: [
        { category: "Passes", title: "Monthly Reload Draw Ticket", coins: 100 },
        { category: "Passes", title: "Early Access Pass", coins: 250 },
        { category: "Digital", title: "Pro Template Pack", coins: 300 },
        { category: "Vouchers", title: "Rs. 500 Voucher", coins: 500 },
      ],
    },
    leaders: {
      title: "Leaderboard",
      subtitle: "Top S.K.Tech community earners ranked by verified coin balance.",
      badge: "Live Rankings Soon",
      emptyNote: "Rankings will populate automatically once member accounts and task verification go live.",
      sampleRows: [
        { rank: 1, name: "Top Earner Slot", coins: 0 },
        { rank: 2, name: "Runner-Up Slot", coins: 0 },
        { rank: 3, name: "Third Place Slot", coins: 0 },
      ],
    },
  },
  si: {
    nav: {
      home: "මුල් පිටුව",
      tasks: "කාර්යයන්",
      rewards: "ත්‍යාග",
      leaders: "ප්‍රමුඛයන්",
    },
    header: {
      profileLabel: "ගිණුම",
      switchLang: "Switch to English",
    },
    home: {
      eyebrow: "S.K.Tech ත්‍යාග මධ්‍යස්ථානය",
      balanceLabel: "පවතින ශේෂය",
      coinsUnit: "කාසි",
      tierProgressLabel: "මාසික ඉලක්කය",
      tierProgressMeta: "කාසි 0 / 500",
      startEarning: "කාර්යයන් බලන්න",
      viewRewards: "ත්‍යාග බලන්න",
      comingSoonTitle: "මූලික පද්ධතිය සූදානම්",
      comingSoonDesc:
        "ගිණුම් පිවිසුම, සජීවී පසුම්බි ශේෂය සහ කාර්ය සත්‍යාපනය ඊළඟ අදියරේදී එක් කෙරේ.",
      verifiedBadge: "PostgreSQL සූදානම්",
    },
    tasks: {
      title: "කාසි උපයන්න",
      subtitle: "S.K.Tech සමාජ මාධ්‍ය කාර්යයන් සම්පූර්ණ කර රහස් කේතයෙන් තහවුරු කරන්න.",
      badge: "කාර්යයන් 4ක් සූදානම්",
      actionLabel: "ළඟදීම",
      items: [
        { platform: "Facebook", title: "S.K.Tech Facebook පිටුව Follow කරන්න", coins: 50 },
        { platform: "YouTube", title: "S.K.Tech YouTube නාලිකාව Subscribe කරන්න", coins: 80 },
        { platform: "TikTok", title: "S.K.Tech TikTok ගිණුම Follow කරන්න", coins: 100 },
        { platform: "WhatsApp", title: "S.K.Tech WhatsApp නාලිකාවට එක්වන්න", coins: 40 },
      ],
    },
    rewards: {
      title: "ත්‍යාග නාමාවලිය",
      subtitle: "ඔබ උපයාගත් කාසි වවුචර්, ඩිජිටල් පැකේජ සහ විශේෂ අවසරපත් සඳහා මාරු කරන්න.",
      badge: "ත්‍යාග 4ක් සූදානම්",
      redeemLabel: "ළඟදීම",
      items: [
        { category: "අවසරපත්", title: "මාසික රීලෝඩ් දිනුම් ඇදීමේ ටිකට්පත", coins: 100 },
        { category: "අවසරපත්", title: "පූර්ව ප්‍රවේශ අවසරපත", coins: 250 },
        { category: "ඩිජිටල්", title: "Pro ටෙම්ප්ලේට් පැකේජය", coins: 300 },
        { category: "වවුචර්", title: "රු. 500 වවුචරය", coins: 500 },
      ],
    },
    leaders: {
      title: "ප්‍රමුඛතා ලැයිස්තුව",
      subtitle: "වැඩිම කාසි ප්‍රමාණයක් උපයාගත් S.K.Tech ප්‍රජා සාමාජිකයන්.",
      badge: "සජීවී ලැයිස්තුව ළඟදීම",
      emptyNote: "සාමාජික ගිණුම් සහ කාර්ය සත්‍යාපනය සක්‍රීය වූ පසු ප්‍රමුඛතා ලැයිස්තුව ස්වයංක්‍රීයව යාවත්කාලීන වේ.",
      sampleRows: [
        { rank: 1, name: "පළමු ස්ථානය", coins: 0 },
        { rank: 2, name: "දෙවන ස්ථානය", coins: 0 },
        { rank: 3, name: "තෙවන ස්ථානය", coins: 0 },
      ],
    },
  },
} as const;
