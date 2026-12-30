import type { GameRuleDoc } from "./types";

export const seetuAttiRuleDoc: GameRuleDoc = {
  id: "seetu-atti",
  playHref: "/games/seetu-atti",
  title: {
    en: "Seetu Atti (සීට්ටු)",
    si: "සීට්ටු (Seetu Atti)",
  },
  tagline: {
    en: "Fast 52-card solo shedding game — empty your hand first, avoid getting CUT, and don't be the last player left (Booruwa)!",
    si: "වේගවත් කාඩ් 52 තනි ක්‍රීඩාව — ඔබේ කාඩ්පත් මුලින්ම අවසන් කර ආරක්ෂිත වන්න, CUT වීමෙන් වළකින්න!",
  },
  overview: {
    players: {
      en: "4 Solo Players (Every player for themselves — no teams)",
      si: "තනි ක්‍රීඩකයන් 4 (කණ්ඩායම් නැත — සෑම කෙනෙක්ම තමා වෙනුවෙන්)",
    },
    deck: {
      en: "52 Cards (2–A, no Jokers — 13 cards dealt each)",
      si: "කාඩ් 52 (2–A, ජෝකර් නැත — එක් අයෙකුට කාඩ් 13 බැගින්)",
    },
    goal: {
      en: "Empty your hand to become Safe before everyone else",
      si: "ඔබේ අතේ ඇති සියලුම කාඩ්පත් අවසන් කර 'Safe' වන්න",
    },
    matchLength: {
      en: "Ends when 3 players are Safe and 1 player remains (Booruwa)",
      si: "ක්‍රීඩකයන් 3ක් Safe වී 1 අයෙකු ඉතිරි වූ විට තරඟය අවසන් වේ",
    },
  },
  cardRankingTable: {
    title: {
      en: "Card Strength Order (Highest → Lowest)",
      si: "කාඩ්පත් බලවත්කම (ඉහළ → පහළ)",
    },
    subtitle: {
      en: "High cards (A, K, Q) are dangerous — if a round gets CUT, the highest lead-suit card picks up the whole pile!",
      si: "ඉහළ කාඩ්පත් (A, K, Q) අවදානම් — වටය CUT වුවහොත් ඉහළම කාඩ්පත දැමූ අය මුළු ගොඩම ගත යුතුය!",
    },
    showPointsColumn: false,
    rows: [
      {
        rank: "A · K · Q",
        highlight: true,
        note: {
          en: "Highest risk cards — easy cut traps, great to dump when cutting",
          si: "වැඩිම අවදානම් කාඩ්පත් — CUT කරන විට ඉවත් කිරීමට සුදුසුයි",
        },
      },
      {
        rank: "J · 10 · 9 · 8",
        note: {
          en: "Mid-range cards — useful for safely ducking under high leads",
          si: "මධ්‍යම කාඩ්පත් — ආරක්ෂිතව අනුගමනය කිරීමට සුදුසුයි",
        },
      },
      {
        rank: "7 · 6 · 5 · 4 · 3 · 2",
        note: {
          en: "Safest low cards (2 is lowest and safest against cuts)",
          si: "ආරක්ෂිතම පහළ කාඩ්පත් (2 අවම වේ)",
        },
      },
    ],
  },
  steps: [
    {
      title: {
        en: "Opening Lead: Ace of Spades (♠A)",
        si: "ආරම්භක අත: ඉස්කෝප්ප ආසියා (♠A)",
      },
      description: {
        en: "All 52 cards are dealt (13 each). Whoever holds the Ace of Spades (♠A) must lead ♠A to start Round 1.",
        si: "කාඩ් 52ම බෙදනු ලැබේ (13 බැගින්). ඉස්කෝප්ප ආසියා (♠A) සතු ක්‍රීඩකයා එය දමා පළමු වටය අරඹයි.",
      },
    },
    {
      title: {
        en: "Follow Suit (No-Cut = Permanent Discard)",
        si: "මුල් වර්ගය අනුගමනය (CUT නැතිනම් ඉවත් කෙරේ)",
      },
      description: {
        en: "Every active player must play a card of the lead suit if they hold one. If everyone follows suit with no cut, the center pile is discarded permanently and the highest card leads next!",
        si: "මුල් වර්ගයේ කාඩ්පතක් ඇත්නම් එයම දැමිය යුතුය. සැමදෙනාම අනුගමනය කළහොත් මැද ගොඩ ස්ථිරව ඉවත් කෙරේ; ඉහළම කාඩ්පත දැමූ අය ඊළඟ වටය අරඹයි.",
      },
    },
    {
      title: {
        en: "The CUT (Immediate Punishment!)",
        si: "CUT කිරීම (ක්ෂණික දඬුවම!)",
      },
      description: {
        en: "If you have NO cards of the lead suit, play ANY card from another suit to CUT! The round stops immediately — whoever played the highest lead-suit card must pick up the ENTIRE center pile (including the cut card) and lead next.",
        si: "මුල් වර්ගයේ කාඩ්පත් නොමැති නම් වෙනත් වර්ගයක කාඩ්පතක් දමා CUT කරන්න! වටය එසැණින් නවතී — ඉහළම කාඩ්පත දැමූ ක්‍රීඩකයා මැද ඇති මුළු ගොඩම අතට ගෙන ඊළඟ වටය ඇරඹිය යුතුය.",
      },
    },
    {
      title: {
        en: "Reach 0 Cards to Become Safe",
        si: "කාඩ් 0 දක්වා අවසන් කර Safe වන්න",
      },
      description: {
        en: "Any player who empties their hand (without being punished on a cut) is Safe and sits out remaining rounds. The last player left holding cards loses (Booruwa).",
        si: "දඬුවම් නොලබා තම අතේ කාඩ්පත් සියල්ල අවසන් කළ ක්‍රීඩකයා Safe වේ. අවසානයේ කාඩ්පත් ඉතිරි වන ක්‍රීඩකයා පරාජය වේ (බූරුවා).",
      },
    },
  ],
  specialRules: [
    {
      badge: { en: "CUT!", si: "CUT!" },
      title: { en: "Immediate Round Stop & Pile Pickup", si: "ක්ෂණිකව මැද ගොඩ අතට ගැනීම" },
      description: {
        en: "A cut ends the trick right away — players who haven't acted yet keep their cards, and the highest lead-suit player absorbs the entire center pile.",
        si: "CUT එකක් සිදු වූ සැණින් වටය අවසන් වේ — ඉහළම මුල් වර්ගයේ කාඩ්පත දැමූ අය මුළු ගොඩම අතට ගනී.",
      },
      tone: "gold",
    },
    {
      badge: { en: "Last Card Trap", si: "අවසන් කාඩ් උගුල" },
      title: { en: "Punished on Your Final Card", si: "අවසන් කාඩ්පතේදී CUT වීම" },
      description: {
        en: "If you play your very last card and get punished by a cut in the same round, you are NOT Safe yet — you pick up the pile and stay in!",
        si: "ඔබේ අවසන් කාඩ්පත දැමූ වටයේදීම CUT වී දඬුවම් ලැබුවහොත් ඔබ Safe නොවේ — ගොඩ අතට ගෙන දිගටම ක්‍රීඩා කළ යුතුය!",
      },
      tone: "neutral",
    },
    {
      badge: { en: "Safe", si: "ආරක්ෂිතයි" },
      title: { en: "First 3 Players Win", si: "පළමු ක්‍රීඩකයන් 3 ජයගනී" },
      description: {
        en: "Once 3 players reach 0 cards, the match ends immediately — finishing 1st, 2nd, or 3rd means victory!",
        si: "ක්‍රීඩකයන් 3 දෙනෙක් කාඩ් 0ට අවසන් කළ සැණින් තරඟය අවසන් වේ!",
      },
      tone: "emerald",
    },
  ],
  proTips: [
    {
      en: "When you get a chance to CUT, dump your highest dangerous card (Ace or King) so you offload the biggest trap onto your rival!",
      si: "CUT කිරීමට අවස්ථාවක් ලැබුණු විට ඔබේ ඉහළම අවදානම් කාඩ්පත (Ace හෝ King) ඉවත් කරන්න!",
    },
    {
      en: "When following suit early in a round, duck under a higher card already on the table — let someone else take the cut risk.",
      si: "වටයේ මුලදී මේසය මත ඉහළ කාඩ්පතක් තිබේ නම් ඊට වඩා පහළ කාඩ්පතක් දමා ආරක්ෂා වන්න.",
    },
    {
      en: "If you're the last player to play in a round and you can follow suit, no one can cut you — safely shed your highest card in that suit!",
      si: "වටයේ අවසන් ක්‍රීඩකයා ඔබ නම් සහ මුල් වර්ගය ඇත්නම් කිසිවෙකුට CUT කළ නොහැක — එම වර්ගයේ ඉහළම කාඩ්පත ආරක්ෂිතව ඉවත් කරන්න!",
    },
  ],
};
