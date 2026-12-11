import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/app-shell";
import { useCampaignReady } from "@/stores/nexus";

export const Route = createFileRoute("/_shell")({
  component: function ShellLayout() {
    const ready = useCampaignReady();
    return (
      <AppShell>
        {ready ? <Outlet /> : <p className="text-sm text-subtle">Собираю кампанию…</p>}
      </AppShell>
    );
  },
});
