import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/features/profile/page";

export const Route = createFileRoute("/_shell/profile")({
  head: () => ({ meta: [{ title: "Профиль — NEXUS" }] }),
  component: ProfilePage,
});
