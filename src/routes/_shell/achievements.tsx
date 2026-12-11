import { createFileRoute } from "@tanstack/react-router";
import { AchievementsPage } from "@/features/achievements/page";

export const Route = createFileRoute("/_shell/achievements")({
  head: () => ({ meta: [{ title: "Награды — NEXUS" }] }),
  component: AchievementsPage,
});
