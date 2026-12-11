import { createFileRoute } from "@tanstack/react-router";
import { QuestsPage } from "@/features/quests/page";

export const Route = createFileRoute("/_shell/quests")({
  head: () => ({ meta: [{ title: "Квесты — NEXUS" }] }),
  component: QuestsPage,
});
