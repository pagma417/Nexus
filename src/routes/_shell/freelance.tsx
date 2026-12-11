import { createFileRoute } from "@tanstack/react-router";
import { FreelancePage } from "@/features/freelance/page";

export const Route = createFileRoute("/_shell/freelance")({
  head: () => ({ meta: [{ title: "Фриланс — NEXUS" }] }),
  component: FreelancePage,
});
