import type { GameRuleDoc } from "./types";

export const omiRuleDoc: GameRuleDoc = {
  id: "omi",
  playHref: "/games/omi",
  title: {
    en: "Omi (ඕමි)",
    si: "ඕමි (Omi)",
  },
  tagline: {
    en: "Sri Lanka's classic 2v2 trump-cutting card game — first team to 10 tokens wins.",
    si: "ශ්‍රී ලංකාවේ ජනප්‍රියම 2v2 තුරුම්පු කාඩ් ක්‍රීඩාව — පළමුව ටෝකන් 10ක් ලබන කණ්ඩායම ජයගනී.",
  },
  overview: {
    players: {
      en: "4 Players (2 Teams of 2 — You & Partner vs Opponents)",
      si: "ක්‍රීඩකයන් 4 (කණ්ඩායම් 2 — ඔබ සහ සගයා vs ප්‍රතිවාදීන්)",
    },
    deck: {
      en: "32 Cards (7, 8, 9, 10, J, Q, K, A)",
      si: "කාඩ් 32 (7, 8, 9, 10, J, Q, K, A)",
    },
    goal: {
      en: "Win 5+ tricks out of 8 each round to earn tokens",
      si: "වටයක අත් 8න් 5ක් හෝ වැඩියෙන් දිනා ටෝකන් උපයන්න",
    },
    matchLength: {
      en: "First team to 10 tokens wins the match",
      si: "පළමුව ටෝකන් 10ක් ලබාගන්නා කණ්ඩායම ජයගනී",
    },
  },
  cardRankingTable: {
    title: {
      en: "Card Strength Order (Highest → Lowest)",
      si: "කාඩ්පත් බලවත්කමේ පිළිවෙල (ඉහළ → පහළ)",
    },
    subtitle: {
      en: "Same hierarchy applies to both lead suit and trump suit.",
      si: "මුල් වර්ගයට සහ තුරුම්පු වර්ගයට එකම පිළිවෙල අදාළ වේ.",
    },
    showPointsColumn: false,
    rows: [
      {
        rank: "A",
        highlight: true,
        note: { en: "Highest card in suit", si: "වර්ගයේ බලවත්ම කාඩ්පත" },
      },
      {
        rank: "K",
        highlight: true,
        note: { en: "Second highest honor", si: "දෙවන බලවත් කාඩ්පත" },
      },
      {
        rank: "Q",
        note: { en: "Upper court card", si: "ඉහළ රූප කාඩ්පත" },
      },
      {
        rank: "J",
        note: { en: "Court card", si: "රූප කාඩ්පත" },
      },
      {
        rank: "10 · 9 · 8 · 7",
        note: {
          en: "Descending number cards (7 is lowest)",
          si: "අවරෝහණ අංක කාඩ්පත් (7 අවම වේ)",
        },
      },
    ],
  },
  steps: [
    {
      title: {
        en: "Phase 1: First 4 Cards & Trump Selection",
        si: "අදියර 1: පළමු කාඩ් 4 සහ තුරුම්පු තේරීම",
      },
      description: {
        en: "Each player receives 4 cards. The player to the dealer's right inspects their 4 cards and chooses the Trump suit (තුරුම්පු).",
        si: "සෑම ක්‍රීඩකයෙකුටම කාඩ් 4 බැගින් බෙදේ. බෙදන්නාගේ දකුණු පස ක්‍රීඩකයා තම කාඩ් 4 බලා තුරුම්පු වර්ගය තෝරයි.",
      },
    },
    {
      title: {
        en: "Phase 2: Remaining 4 Cards",
        si: "අදියර 2: ඉතිරි කාඩ් 4 බෙදීම",
      },
      description: {
        en: "Once Trump is announced, the remaining 4 cards are dealt to every player (8 cards each). The Trump selector leads Trick 1.",
        si: "තුරුම්පු තෝරාගත් පසු ඉතිරි කාඩ් 4 බැගින් බෙදේ (සැමට කාඩ් 8ක්). තුරුම්පු තේරූ ක්‍රීඩකයා පළමු අත අරඹයි.",
      },
    },
    {
      title: {
        en: "Follow Suit or Cut with Trump",
        si: "මුල් වර්ගය අනුගමනය හෝ තුරුම්පු කැපීම",
      },
      description: {
        en: "You must play a card matching the lead suit if you hold one. If void in the lead suit, you may play any card — including a Trump card to cut and win the trick.",
        si: "මුල් වර්ගයේ කාඩ්පතක් ඔබ සතු නම් එයම දැමිය යුතුය. නොමැති නම් ඕනෑම කාඩ්පතක් දැමිය හැක — තුරුම්පු කාඩ්පතකින් අත කපා දිනාගත හැක.",
      },
    },
    {
      title: {
        en: "Winning Tricks & Scoring Tokens",
        si: "අත් දිනීම සහ ටෝකන් ලකුණු කිරීම",
      },
      description: {
        en: "Highest Trump wins the trick; if no Trump is played, highest card of the lead suit wins. The trick winner leads the next trick across all 8 tricks.",
        si: "ඉහළම තුරුම්පු කාඩ්පත අත දිනයි; තුරුම්පු නොමැති නම් මුල් වර්ගයේ ඉහළම කාඩ්පත දිනයි. අත දිනූ ක්‍රීඩකයා ඊළඟ අත අරඹයි.",
      },
    },
  ],
  specialRules: [
    {
      badge: { en: "+1 Token", si: "+1 ටෝකන්" },
      title: { en: "Trump Team Win (5–3, 6–2, 7–1)", si: "තුරුම්පු කණ්ඩායමේ ජය" },
      description: {
        en: "If the team that chose Trump wins 5 to 7 tricks, they earn 1 token.",
        si: "තුරුම්පු තේරූ කණ්ඩායම අත් 5–7ක් දිනුවහොත් ටෝකන් 1ක් හිමිවේ.",
      },
      tone: "neutral",
    },
    {
      badge: { en: "+2 Tokens", si: "+2 ටෝකන්" },
      title: { en: "Defending Team Win", si: "ප්‍රතිවාදී කණ්ඩායමේ ජය" },
      description: {
        en: "If the non-trump team wins 5 to 7 tricks against the Trump callers, they earn 2 tokens!",
        si: "තුරුම්පු නොතේරූ කණ්ඩායම අත් 5–7ක් දිනුවහොත් ටෝකන් 2ක් හිමිවේ!",
      },
      tone: "emerald",
    },
    {
      badge: { en: "+3 Tokens", si: "+3 ටෝකන්" },
      title: { en: "Kapothi (8–0 Clean Sweep)", si: "කපෝති (8–0 සම්පූර්ණ ජය)" },
      description: {
        en: "Winning all 8 tricks in a round awards a massive 3 tokens immediately.",
        si: "වටයක අත් 8ම දිනා ගැනීමෙන් එකවර ටෝකන් 3ක් හිමිවේ.",
      },
      tone: "gold",
    },
    {
      badge: { en: "4–4 Tie", si: "4–4 සමයි" },
      title: { en: "Carry-Over Stake Stacking", si: "අමතර ටෝකන් ගොඩගැසීම" },
      description: {
        en: "On a 4–4 tie, neither team scores — +1 carry-over token stacks onto the next non-tied round's winner!",
        si: "4–4 සම වූ විට කිසිවෙකුට ටෝකන් නොලැබේ — ඊළඟ ජයග්‍රාහී වටයට +1 අමතර ටෝකනයක් එකතු වේ!",
      },
      tone: "gold",
    },
  ],
  proTips: [
    {
      en: "Never waste a Trump card when your Partner is already winning the trick with an Ace or King.",
      si: "ඔබේ සගයා දැනටමත් Ace හෝ King එකකින් අත දිනා සිටින විට තුරුම්පු නාස්ති නොකරන්න.",
    },
    {
      en: "When choosing Trump from 4 cards, prioritize having 2+ cards in the same suit backed by A or K.",
      si: "පළමු කාඩ් 4න් තුරුම්පු තෝරන විට, A හෝ K සමඟ එකම වර්ගයේ කාඩ් 2ක් හෝ වැඩි ගණනක් ඇති වර්ගය තෝරන්න.",
    },
    {
      en: "Count how many Trumps have already been played — once opponents are out of Trumps, your high off-suit cards become guaranteed winners.",
      si: "දැනටමත් ක්‍රීඩා වූ තුරුම්පු ගණන මතක තබා ගන්න — ප්‍රතිවාදීන්ගේ තුරුම්පු අවසන් වූ පසු ඔබේ ඉහළ කාඩ්පත් ස්ථිර ජයග්‍රහණ වේ.",
    },
  ],
};
