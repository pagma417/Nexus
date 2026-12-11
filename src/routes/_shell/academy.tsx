import { createFileRoute } from "@tanstack/react-router";
import { AcademyPage } from "@/features/academy/page";

export const Route = createFileRoute("/_shell/academy")({
  head: () => ({ meta: [{ title: "Академия — NEXUS" }] }),
  component: AcademyPage,
});
