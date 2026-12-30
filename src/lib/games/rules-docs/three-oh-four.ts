import type { GameRuleDoc } from "./types";

export const threeOhFourRuleDoc: GameRuleDoc = {
  id: "304",
  playHref: "/games/304",
  title: {
    en: "304 (Three Hundred & Four)",
    si: "304 (තුන්සිය හතර)",
  },
  tagline: {
    en: "Strategic bidding & hidden closed-trump card game — 304 total points in every round.",
    si: "උපායමාර්ගික ලංසු තැබීමේ සහ සැඟවුණු තුරුම්පු කාඩ් ක්‍රීඩාව — සෑම වටයකම මුළු ලකුණු 304කි.",
  },
  overview: {
    players: {
      en: "4 Players (2 Teams of 2 — You & Partner vs Opponents)",
      si: "ක්‍රීඩකයන් 4 (කණ්ඩායම් 2 — ඔබ සහ සගයා vs ප්‍රතිවාදීන්)",
    },
    deck: {
      en: "32 Cards (J, 9, A, 10, K, Q, 8, 7 — Total 304 Points)",
      si: "කාඩ් 32 (J, 9, A, 10, K, Q, 8, 7 — මුළු ලකුණු 304)",
    },
    goal: {
      en: "Meet or beat your team's bid (160–304), or break the opponents' contract",
      si: "ඔබේ කණ්ඩායමේ ලංසුව (160–304) සම්පූර්ණ කරන්න, හෝ ප්‍රතිවාදී ලංසුව බිඳ දමන්න",
    },
    matchLength: {
      en: "First team to 10 stones wins the match",
      si: "පළමුව ලකුණු 10ක් ලබාගන්නා කණ්ඩායම ජයගනී",
    },
  },
  cardRankingTable: {
    title: {
      en: "304 Card Point & Strength Hierarchy",
      si: "304 කාඩ්පත් ලකුණු සහ බලවත්කම",
    },
    subtitle: {
      en: "Card strength matches point value (J is strongest, 7 is lowest).",
      si: "කාඩ්පත් බලවත්කම ලකුණු අගයට සමාන වේ (J බලවත්ම, 7 අවම).",
    },
    showPointsColumn: true,
    totalLabel: {
      en: "76 pts × 4 suits = 304 Total Points",
      si: "වර්ගයකට 76 × වර්ග 4 = මුළු ලකුණු 304",
    },
    rows: [
      {
        rank: "J",
        points: 30,
        highlight: true,
        note: { en: "Strongest card (Jack)", si: "බලවත්ම කාඩ්පත (ජැක්)" },
      },
      {
        rank: "9",
        points: 20,
        highlight: true,
        note: { en: "Second strongest", si: "දෙවන බලවත්ම කාඩ්පත" },
      },
      {
        rank: "A",
        points: 11,
        note: { en: "Ace", si: "ආසියා (Ace)" },
      },
      {
        rank: "10",
        points: 10,
        note: { en: "Ten", si: "දහය (10)" },
      },
      {
        rank: "K",
        points: 3,
        note: { en: "King", si: "රජු (King)" },
      },
      {
        rank: "Q",
        points: 2,
        note: { en: "Queen", si: "රැජින (Queen)" },
      },
      {
        rank: "8 · 7",
        points: 0,
        note: { en: "Zero-point cards", si: "ලකුණු රහිත කාඩ්පත්" },
      },
    ],
  },
  steps: [
    {
      title: {
        en: "Phase 1: First 4 Cards & Bidding (160–304)",
        si: "අදියර 1: පළමු කාඩ් 4 සහ ලංසු තැබීම (160–304)",
      },
      description: {
        en: "4 cards are dealt to each player. Starting from the dealer's right, players bid (160 to 304 in steps of 10) or Pass. If all 4 players pass, the round automatically re-deals.",
        si: "සැමට කාඩ් 4 බැගින් බෙදේ. බෙදන්නාගේ දකුණු පසින් අරඹා 160–304 අතර ලංසු තබන්න හෝ Pass කරන්න. සියලු දෙනා Pass කළහොත් නැවත කාඩ් බෙදේ.",
      },
    },
    {
      title: {
        en: "Closed Trump Selection & Phase 2 Deal",
        si: "සැඟවුණු තුරුම්පු තේරීම සහ ඉතිරි කාඩ් 4",
      },
      description: {
        en: "The highest bidder secretly chooses 1 of their 4 cards to place face-down as the Closed Trump — its suit becomes Trump. Then the remaining 4 cards are dealt (8 cards each).",
        si: "ඉහළම ලංසුකරු තම කාඩ් 4න් එකක් මුහුණ යටට හරවා සැඟවුණු තුරුම්පු ලෙස තබයි. ඉන්පසු ඉතිරි කාඩ් 4 බැගින් බෙදේ.",
      },
    },
    {
      title: {
        en: "Follow Suit & Open Closed Trump",
        si: "මුල් වර්ගය අනුගමනය සහ තුරුම්පු විවෘත කිරීම",
      },
      description: {
        en: "Follow the lead suit if you hold it. While Trump is closed, no trump cuts happen. When void in the lead suit, you may either discard or tap 'Open Closed Trump' to flip it face-up!",
        si: "මුල් වර්ගයේ කාඩ්පතක් ඇත්නම් එයම දමන්න. තුරුම්පු සැඟවී ඇති තාක් කැපීම් නැත. මුල් වර්ගය නොමැති විට 'Open Closed Trump' ඔබා තුරුම්පු විවෘත කළ හැක!",
      },
    },
    {
      title: {
        en: "Count Trick Points & Settle Contract",
        si: "ලකුණු ගණන් කිරීම සහ කොන්ත්‍රාත්තුව තීරණය",
      },
      description: {
        en: "Every trick's card points go to the winning team. After 8 tricks, if the bidding team's points ≥ their bid, they win the round; otherwise the defenders win!",
        si: "සෑම අතකම කාඩ් ලකුණු ජයග්‍රාහී කණ්ඩායමට එක්වේ. අත් 8 අවසානයේ ලංසු කණ්ඩායම තම ලංසුව සම්පූර්ණ කළහොත් ජයගනී; නැතහොත් ප්‍රතිවාදීන් ජයගනී!",
      },
    },
  ],
  specialRules: [
    {
      badge: { en: "Closed Trump", si: "සැඟවුණු තුරුම්පු" },
      title: { en: "Hidden Until First Void Reveal", si: "විවෘත කරන තුරු සැඟවී පවතී" },
      description: {
        en: "Until a void player opens Trump, cards of the trump suit do NOT cut. Once flipped open, highest Trump wins the trick.",
        si: "කිසිවෙකු තුරුම්පු විවෘත කරන තුරු තුරුම්පු කැපීම් ක්‍රියාත්මක නොවේ. විවෘත කළ පසු ඉහළම තුරුම්පු කාඩ්පත අත දිනයි.",
      },
      tone: "gold",
    },
    {
      badge: { en: "+1 / +2 / +3", si: "+1 / +2 / +3" },
      title: { en: "Contract Made Rewards", si: "ලංසුව සම්පූර්ණ කිරීමේ ජය" },
      description: {
        en: "Making a 160–240 contract awards +1 stone; 250–300 awards +2 stones; a perfect 304 awards +3 stones!",
        si: "160–240 ලංසුවට +1, 250–300 ලංසුවට +2, සහ 304 සම්පූර්ණ ජයට +3 ලකුණු හිමිවේ!",
      },
      tone: "emerald",
    },
    {
      badge: { en: "+2 Stones", si: "+2 ලකුණු" },
      title: { en: "Breaking the Contract", si: "ලංසුව බිඳ දැමීම" },
      description: {
        en: "If the bidding team falls short of their contract, the defending team earns +2 stones.",
        si: "ලංසු කණ්ඩායම තම ලංසුවට වඩා අඩු ලකුණු ලබාගතහොත් ප්‍රතිවාදී කණ්ඩායමට +2 ලකුණු හිමිවේ.",
      },
      tone: "neutral",
    },
  ],
  proTips: [
    {
      en: "Jacks (30 pts) and Nines (20 pts) make up 200 of the 304 points in the deck — count them carefully before bidding high.",
      si: "J (30) සහ 9 (20) කාඩ්පත් මුළු ලකුණු 304න් 200ක් නියෝජනය කරයි — ඉහළ ලංසු තැබීමට පෙර ඒවා ගණන් බලන්න.",
    },
    {
      en: "Hide a low card (7, 8, Q, or K) of your strongest suit as Closed Trump so your J and 9 stay immediately playable.",
      si: "ඔබේ ශක්තිමත්ම වර්ගයේ අඩු කාඩ්පතක් (7, 8, Q, K) සැඟවුණු තුරුම්පු ලෙස තබා J සහ 9 ක්‍රීඩා කිරීමට තබාගන්න.",
    },
    {
      en: "When your partner is winning a trick with a Jack, feed them a 10 or Ace if you can safely follow suit!",
      si: "ඔබේ සගයා J එකකින් අත දිනා සිටින විට, හැකි නම් 10 හෝ Ace එකක් දමා ලකුණු වැඩි කරන්න!",
    },
  ],
};
