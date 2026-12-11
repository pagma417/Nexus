import { createFileRoute } from "@tanstack/react-router";
import { SkillsPage } from "@/features/skills/page";

export const Route = createFileRoute("/_shell/skills")({
  head: () => ({ meta: [{ title: "Навыки — NEXUS" }] }),
  component: SkillsPage,
});
