import type { GameRuleDoc } from "./types";

export const chessRuleDoc: GameRuleDoc = {
  id: "chess",
  playHref: "/games/chess",
  title: {
    en: "Chess (චෙස්)",
    si: "චෙස් (Chess)",
  },
  tagline: {
    en: "The timeless 8×8 strategy game — checkmate the opponent's King against our 3-level AI or a friend.",
    si: "ලොව ජනප්‍රියම 8×8 උපායමාර්ගික පුවරු ක්‍රීඩාව — AI සමඟ හෝ මිතුරෙකු සමඟ ක්‍රීඩා කර ප්‍රතිවාදී රජු Checkmate කරන්න.",
  },
  overview: {
    players: {
      en: "2 Players — vs AI (Easy / Medium / Hard) or Pass & Play",
      si: "ක්‍රීඩකයන් 2 — AI (පහසු / මධ්‍යම / දුෂ්කර) හෝ මිතුරෙකු සමඟ",
    },
    deck: {
      en: "8×8 Board · 16 Pieces Each (King, Queen, 2 Rooks, 2 Bishops, 2 Knights, 8 Pawns)",
      si: "8×8 පුවරුව · කෑලි 16 බැගින් (රජු, රැජින, රූක් 2, බිෂොප් 2, නයිට් 2, පෝන් 8)",
    },
    goal: {
      en: "Trap the opponent's King in Checkmate with no legal escape",
      si: "ප්‍රතිවාදී රජුට පලා යාමට ඉඩක් නොමැති වන සේ Checkmate කරන්න",
    },
    matchLength: {
      en: "Single match — ends on Checkmate, Stalemate, or Draw",
      si: "Checkmate, Stalemate හෝ සම වීමෙන් තරඟය අවසන් වේ",
    },
  },
  cardRankingTable: {
    title: {
      en: "Piece Values & Movement Summary",
      si: "ඉත්තන්ගේ අගය සහ ගමන් රටාව",
    },
    subtitle: {
      en: "Standard material values used for strategy & AI evaluation.",
      si: "උපායමාර්ගික ඇගයීම සඳහා භාවිතා වන සම්මත ලකුණු අගයන්.",
    },
    showPointsColumn: true,
    rows: [
      {
        rank: "♔ K",
        highlight: true,
        note: {
          en: "King — 1 square any direction (protect at all costs!)",
          si: "රජු — ඕනෑම දිශාවකට කොටු 1ක් (රැකගැනීම අත්‍යවශ්‍යයි!)",
        },
      },
      {
        rank: "♕ Q",
        points: 9,
        highlight: true,
        note: {
          en: "Queen — any distance straight or diagonal",
          si: "රැජින — කෙළින් හෝ විකර්ණව ඕනෑම දුරක්",
        },
      },
      {
        rank: "♖ R",
        points: 5,
        note: {
          en: "Rook — any distance horizontally or vertically",
          si: "රූක් — තිරස්ව හෝ සිරස්ව ඕනෑම දුරක්",
        },
      },
      {
        rank: "♗ B",
        points: 3,
        note: {
          en: "Bishop — any distance diagonally",
          si: "බිෂොප් — විකර්ණව ඕනෑම දුරක්",
        },
      },
      {
        rank: "♘ N",
        points: 3,
        note: {
          en: "Knight — L-shape (jumps over other pieces)",
          si: "නයිට් — L හැඩයට (අනෙක් ඉත්තන් උඩින් පනී)",
        },
      },
      {
        rank: "♙ P",
        points: 1,
        note: {
          en: "Pawn — 1 forward (2 on first move), captures diagonally",
          si: "පෝන් — ඉදිරියට 1ක් (මුල් වර 2ක්), විකර්ණව කපයි",
        },
      },
    ],
  },
  steps: [
    {
      title: {
        en: "White Moves First",
        si: "සුදු පිල පළමු පියවර තබයි",
      },
      description: {
        en: "Tap any of your pieces to highlight legal target squares with warm gold dots, then tap a highlighted square to move.",
        si: "ඔබේ ඉත්තෙකු මත තට්ටු කළ විට යා හැකි කොටු රන් තිත් වලින් පෙන්වයි — ඉන් එකක් තෝරා ගමන් කරන්න.",
      },
    },
    {
      title: {
        en: "Control the Center & Develop Pieces",
        si: "මැද කොටු පාලනය සහ ඉත්තන් විහිදුවීම",
      },
      description: {
        en: "Bring your Knights and Bishops out early, control the central squares (e4, d4, e5, d5), and castle your King to safety.",
        si: "නයිට් සහ බිෂොප් ඉත්තන් ඉක්මනින් පිටතට ගෙන මැද කොටු පාලනය කර, රජු Castling මගින් ආරක්ෂා කරන්න.",
      },
    },
    {
      title: {
        en: "Check & Escape",
        si: "Check සහ ආරක්ෂා වීම",
      },
      description: {
        en: "When a King is attacked (red glow), you must immediately escape by moving the King, blocking the attack, or capturing the attacking piece.",
        si: "රජුට තර්ජනයක් (රතු පැහැය) ඇති වූ විට රජු ඉවත් කිරීම, මඟ ඇහිරීම හෝ ප්‍රහාරක ඉත්තා කැපීම කළ යුතුය.",
      },
    },
    {
      title: {
        en: "Checkmate Wins the Match",
        si: "Checkmate මගින් තරඟය ජයගන්න",
      },
      description: {
        en: "If the opponent's King is in check with zero legal escapes, it's Checkmate! If a player has no legal moves and is NOT in check, it's a Stalemate (draw).",
        si: "රජු Check වී කිසිදු නීත්‍යානුකූල ගමනක් නොමැති නම් Checkmate වේ! Check නොවී ගමන් නොමැති නම් Stalemate (සම) වේ.",
      },
    },
  ],
  specialRules: [
    {
      badge: { en: "Castling", si: "Castling" },
      title: { en: "King + Rook Safety Move", si: "රජු සහ රූක් ආරක්ෂිත හුවමාරුව" },
      description: {
        en: "Move your King 2 squares toward an unmoved Rook (if squares between are clear and King is not passing through check).",
        si: "රජු සහ රූක් කලින් චලනය නොවී ඇති විට, අතරමැද කොටු හිස් නම් රජු කොටු 2ක් ගෙන යා හැක.",
      },
      tone: "gold",
    },
    {
      badge: { en: "Promotion", si: "උසස්වීම" },
      title: { en: "Pawn Reaches the Last Rank", si: "පෝන් අවසන් පේළියට ළඟා වීම" },
      description: {
        en: "When a Pawn reaches the opponent's back rank, promote it into a Queen, Rook, Bishop, or Knight!",
        si: "පෝන් ඉත්තෙකු ප්‍රතිවාදී අවසන් පේළියට ළඟා වූ විට රැජින, රූක්, බිෂොප් හෝ නයිට් බවට පත් කළ හැක!",
      },
      tone: "emerald",
    },
    {
      badge: { en: "En Passant", si: "En Passant" },
      title: { en: "Special Pawn Capture", si: "විශේෂ පෝන් කැපීම" },
      description: {
        en: "If an enemy Pawn advances 2 squares past your adjacent Pawn, you may capture it diagonally on the very next turn.",
        si: "ප්‍රතිවාදී පෝන් එකක් කොටු 2ක් ඉදිරියට පැමිණ ඔබේ පෝන් එක අසල නැවතුනහොත්, ඊළඟ වාරයේදීම එය විකර්ණව කැපිය හැක.",
      },
      tone: "neutral",
    },
  ],
  proTips: [
    {
      en: "Start on Easy to practice tactics, then challenge Medium or Hard (Minimax Alpha-Beta AI).",
      si: "පුහුණුව සඳහා Easy මට්ටමෙන් අරඹා, ඉන්පසු Medium හෝ Hard AI සමඟ තරඟ කරන්න.",
    },
    {
      en: "Use the Flip Board button when playing 2-Player Pass & Play on the same phone.",
      si: "එකම දුරකථනයේ මිතුරෙකු සමඟ ක්‍රීඩා කරන විට Flip Board බොත්තම භාවිතා කරන්න.",
    },
    {
      en: "Don't bring your Queen out too early — opponents can attack it while developing their own pieces.",
      si: "රැජින ඉතා ඉක්මනින් ඉදිරියට නොගන්න — ප්‍රතිවාදීන්ට එයට පහර දෙමින් තම ඉත්තන් විහිදුවිය හැක.",
    },
  ],
};
