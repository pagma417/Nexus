import { createFileRoute } from "@tanstack/react-router";
import { KnowledgePage } from "@/features/knowledge/page";

export const Route = createFileRoute("/_shell/knowledge")({
  head: () => ({ meta: [{ title: "Знания — NEXUS" }] }),
  component: KnowledgePage,
});
