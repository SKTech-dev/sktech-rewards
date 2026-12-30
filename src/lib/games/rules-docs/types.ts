export interface BilingualText {
  en: string;
  si: string;
}

export interface GameRuleOverview {
  players: BilingualText;
  deck: BilingualText;
  goal: BilingualText;
  matchLength: BilingualText;
}

export interface CardRankingRow {
  rank: string;
  points?: number;
  note: BilingualText;
  highlight?: boolean;
}

export interface GameRuleStep {
  title: BilingualText;
  description: BilingualText;
}

export interface GameSpecialRule {
  badge: BilingualText;
  title: BilingualText;
  description: BilingualText;
  tone?: "gold" | "emerald" | "neutral";
}

export interface GameRuleDoc {
  id: string;
  playHref: string;
  title: BilingualText;
  tagline: BilingualText;
  overview: GameRuleOverview;
  cardRankingTable?: {
    title: BilingualText;
    subtitle?: BilingualText;
    showPointsColumn: boolean;
    totalLabel?: BilingualText;
    rows: CardRankingRow[];
  };
  steps: GameRuleStep[];
  specialRules: GameSpecialRule[];
  proTips: BilingualText[];
}
