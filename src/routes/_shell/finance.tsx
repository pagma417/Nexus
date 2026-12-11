import { createFileRoute } from "@tanstack/react-router";
import { FinancePage } from "@/features/finance/page";

export const Route = createFileRoute("/_shell/finance")({
  head: () => ({ meta: [{ title: "Финансы — NEXUS" }] }),
  component: FinancePage,
});
