import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GameRulesView } from "@/components/games/rules/GameRulesView";
import { allGameRuleDocs, getGameRuleDoc } from "@/lib/games/rules-docs";

export function generateStaticParams() {
  return allGameRuleDocs.map((doc) => ({
    gameId: doc.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ gameId: string }>;
}): Promise<Metadata> {
  const { gameId } = await params;
  const doc = getGameRuleDoc(gameId);
  if (!doc) {
    return { title: "Game Rules | SKTech Rewards" };
  }
  return {
    title: `${doc.title.en} Rules — How to Play | SKTech Rewards`,
    description: doc.tagline.en,
  };
}

export default async function GameRulesPage({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) {
  const { gameId } = await params;
  const doc = getGameRuleDoc(gameId);

  if (!doc) {
    notFound();
  }

  return <GameRulesView doc={doc} showBackLink showPlayCta />;
}
