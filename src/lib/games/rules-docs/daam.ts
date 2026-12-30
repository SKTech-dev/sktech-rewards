import type { GameRuleDoc } from "./types";

export const daamRuleDoc: GameRuleDoc = {
  id: "daam",
  playHref: "/games/daam",
  title: {
    en: "Daam (දාම් / Checkers)",
    si: "දාම් (Daam / Checkers)",
  },
  tagline: {
    en: "Play 12×12 Sri Lankan Village Daam (30 vs 30), 10×10 International Flying-King, or 8×8 Classic Checkers.",
    si: "12×12 ශ්‍රී ලාංකික ගැමි දාම් (30 vs 30), 10×10 ජාත්‍යන්තර සහ 8×8 සම්මත දාම් ක්‍රීඩා කරන්න.",
  },
  overview: {
    players: {
      en: "2 Players — vs AI (Easy / Medium / Hard) or 2P Local",
      si: "ක්‍රීඩකයන් 2 — AI (පහසු / මධ්‍යම / දුෂ්කර) හෝ මිතුරෙකු සමඟ",
    },
    deck: {
      en: "12×12 (30 vs 30), 10×10 (20 vs 20), or 8×8 (12 vs 12) on dark squares",
      si: "12×12 (30 vs 30), 10×10 (20 vs 20) හෝ 8×8 (12 vs 12) අඳුරු කොටු මත",
    },
    goal: {
      en: "Capture all opponent pieces or block them from making any legal move",
      si: "ප්‍රතිවාදියාගේ සියලුම ඉත්තන් කපන්න හෝ ගමන් කිරීමට නොහැකි ලෙස අවහිර කරන්න",
    },
    matchLength: {
      en: "Single match — ends on elimination, trap, or 40-ply draw",
      si: "සියලු ඉත්තන් අවසන් වීම, අවහිර වීම හෝ 40-ගමන් සම වීමෙන් අවසන් වේ",
    },
  },
  cardRankingTable: {
    title: {
      en: "8×8 vs 10×10 vs 12×12 Sri Lankan Daam",
      si: "8×8 · 10×10 · 12×12 ශ්‍රී ලාංකික දාම් වෙනස්කම්",
    },
    showPointsColumn: false,
    rows: [
      {
        rank: "12×12",
        highlight: true,
        note: {
          en: "30 vs 30 Sri Lankan Village Daam (5 rows/side, middle 2 rows empty) · Forward/back captures & Flying Kings!",
          si: "30 vs 30 ශ්‍රී ලාංකික ගැමි දාම් (පේළි 5 බැගින්, මැද පේළි 2 හිස්) · ඉදිරි/පසුපස කැපීම් සහ පියාඹන රජු!",
        },
      },
      {
        rank: "10×10",
        highlight: true,
        note: {
          en: "20 vs 20 International Daam · Men capture forward & backward · Flying Kings slide any diagonal distance",
          si: "20 vs 20 ජාත්‍යන්තර දාම් · ඉදිරියට හා පසුපසට කපයි · පියාඹන රජු ඕනෑම දුරක් යයි",
        },
      },
      {
        rank: "8×8",
        note: {
          en: "12 vs 12 Classic Checkers · Men capture forward · Kings move & capture 1 step diagonally",
          si: "12 vs 12 සම්මත · ඉදිරියට පමණක් කපයි · රජු කොටු 1 බැගින් සෑම දිශාවටම යයි",
        },
      },
    ],
  },
  steps: [
    {
      title: {
        en: "Diagonal Movement on Dark Squares",
        si: "අඳුරු කොටු මත විකර්ණ ගමන",
      },
      description: {
        en: "White moves first. Regular pieces slide 1 dark square diagonally forward. Tap a piece to highlight legal gold target dots.",
        si: "සුදු පිල පළමුව ගමන් කරයි. සාමාන්‍ය ඉත්තන් ඉදිරියට අඳුරු කොටු 1ක් විකර්ණව යයි.",
      },
    },
    {
      title: {
        en: "Mandatory Captures & Red Highlights",
        si: "අනිවාර්ය කැපීම් සහ රතු ලකුණු",
      },
      description: {
        en: "When Forced Capture is ON (default), pieces that can jump an opponent glow with a red ring — you must capture before making quiet moves.",
        si: "අනිවාර්ය කැපීම සක්‍රීය විට කැපිය හැකි ඉත්තන් රතු වළල්ලකින් පෙන්වයි — ඒවා අනිවාර්යයෙන් කැපිය යුතුය.",
      },
    },
    {
      title: {
        en: "Multi-Jump Chains",
        si: "අඛණ්ඩ බහු-කැපීම් (Multi-Jump)",
      },
      description: {
        en: "If your piece lands on a square where another capture is immediately available, your turn continues on that exact piece until the chain ends!",
        si: "කැපීමකින් පසු එම ඉත්තාට තවත් ඉත්තෙකු කැපිය හැකි නම්, අඛණ්ඩව කැපීම අවසන් වන තුරු ඔබේ වාරය දිගටම පවතී!",
      },
    },
    {
      title: {
        en: "King Promotion (දාම් / රජා)",
        si: "රජු (දාම්) බවට පත්වීම",
      },
      description: {
        en: "Reach the opposite back row to earn a gold crown! Kings move in all 4 diagonal directions — and fly across the entire board on 10×10.",
        si: "ප්‍රතිවාදී අවසන් පේළියට ළඟා වූ විට රන් ඔටුන්නක් (දාම්) හිමිවේ! 10×10 පුවරුවේදී රජු ඕනෑම දුරක් විකර්ණව ගමන් කරයි.",
      },
    },
  ],
  specialRules: [
    {
      badge: { en: "Flying King", si: "පියාඹන රජු" },
      title: { en: "10×10 Long-Range Diagonal Captures", si: "10×10 දිගු දුර විකර්ණ කැපීම්" },
      description: {
        en: "On 10×10 Daam, a crowned King can slide across multiple empty squares, leap a distant enemy piece, and land on any empty square beyond it.",
        si: "10×10 දාම් පුවරුවේ රජුට හිස් කොටු කිහිපයක් හරහා පියාඹා දුර ඇති ඉත්තෙකු කපා එහා පැත්තේ ඕනෑම හිස් කොටුවක නතර විය හැක.",
      },
      tone: "gold",
    },
    {
      badge: { en: "Forced", si: "අනිවාර්ය" },
      title: { en: "Mandatory Capture Toggle", si: "අනිවාර්ය කැපීම සක්‍රීය / අක්‍රීය" },
      description: {
        en: "Mandatory capture is ON by default for authentic tournament Daam — toggle it OFF anytime for casual practice.",
        si: "සැබෑ තරඟ නීති සඳහා අනිවාර්ය කැපීම සක්‍රීය කර ඇත — සැහැල්ලු පුහුණුව සඳහා අවශ්‍ය නම් අක්‍රීය කළ හැක.",
      },
      tone: "emerald",
    },
  ],
  proTips: [
    {
      en: "Protect your back row early — keeping guard pieces there stops the opponent from crowning Kings.",
      si: "ඔබේ අවසන් පේළිය ආරක්ෂා කරගන්න — එමගින් ප්‍රතිවාදියා රජුන් සෑදීම වළක්වා ගත හැක.",
    },
    {
      en: "Control the center squares so your pieces can threaten captures in both diagonal directions.",
      si: "පුවරුවේ මැද කොටු පාලනය කිරීමෙන් දෙපසටම ප්‍රහාර එල්ල කළ හැක.",
    },
    {
      en: "Use forced captures as bait — sacrifice 1 piece to set up a devastating 2- or 3-piece multi-jump counter!",
      si: "අනිවාර්ය කැපීම උගුලක් ලෙස භාවිතා කරන්න — ඉත්තෙකු පූජා කර ප්‍රතිවාදී ඉත්තන් 2–3ක් එකවර කපන්න!",
    },
  ],
};
