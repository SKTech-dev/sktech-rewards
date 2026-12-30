import { chessRuleDoc } from "./chess";
import { daamRuleDoc } from "./daam";
import { omiRuleDoc } from "./omi";
import { seetuAttiRuleDoc } from "./seetu-atti";
import { threeOhFourRuleDoc } from "./three-oh-four";
import type { GameRuleDoc } from "./types";

export const allGameRuleDocs: readonly GameRuleDoc[] = [
  omiRuleDoc,
  threeOhFourRuleDoc,
  seetuAttiRuleDoc,
  chessRuleDoc,
  daamRuleDoc,
];

const rulesById = new Map<string, GameRuleDoc>(
  allGameRuleDocs.map((doc) => [doc.id, doc])
);

export function getGameRuleDoc(gameId: string): GameRuleDoc | null {
  return rulesById.get(gameId.toLowerCase()) ?? null;
}

export * from "./types";
export { omiRuleDoc, threeOhFourRuleDoc, seetuAttiRuleDoc, chessRuleDoc, daamRuleDoc };
