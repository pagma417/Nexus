import { createFileRoute } from "@tanstack/react-router";
import { LifePage } from "@/features/life/page";

export const Route = createFileRoute("/_shell/life")({
  head: () => ({ meta: [{ title: "Жизнь — NEXUS" }] }),
  component: LifePage,
});
