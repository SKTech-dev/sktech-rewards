import type { GamePlugin } from "../../types";
import { get304BotMove } from "./bot";
import {
  apply304Move,
  get304LegalMoves,
  init304Match,
  is304RoundOver,
  score304Round,
} from "./rules";
import type { ThreeOhFourMove, ThreeOhFourState } from "./types";

export const threeOhFourPlugin: GamePlugin<ThreeOhFourState, ThreeOhFourMove> =
  {
    id: "304",
    nameEn: "304",
    nameSi: "304 (තුන්සිය හතර)",
    initMatch: init304Match,
    getLegalMoves: get304LegalMoves,
    applyMove: apply304Move,
    isRoundOver: is304RoundOver,
    scoreRound: score304Round,
    getBotMove: get304BotMove,
  };

export * from "./types";
export * from "./rules";
export * from "./bot";
