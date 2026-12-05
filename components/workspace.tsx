"use client";

import { WorkspaceShell } from "@/components/workspace-shell";
import { ConnectionsPage } from "@/components/pages/connections-page";
import { DestinationsPage, SourcesPage } from "@/components/pages/catalog-pages";
import { EventsPage } from "@/components/pages/events-page";
import { OverviewPage } from "@/components/pages/overview-page";
import { RoutingPage } from "@/components/pages/routing-page";
import { SettingsPage } from "@/components/pages/settings-page";
import { TrackingPlansPage } from "@/components/pages/tracking-plans-page";

export function Workspace({
  section,
  initialQuery = "",
  initialSource = "all",
}: {
  section: string;
  initialQuery?: string;
  initialSource?: string;
}) {
  const page = section === "sources" ? <SourcesPage />
    : section === "destinations" ? <DestinationsPage />
      : section === "events" ? <EventsPage initialQuery={initialQuery} initialSource={initialSource} />
        : section === "tracking-plans" ? <TrackingPlansPage />
          : section === "routing" ? <RoutingPage />
            : section === "connections" ? <ConnectionsPage />
              : section === "settings" ? <SettingsPage />
                : <OverviewPage />;
  return <WorkspaceShell section={section}><div key={section}>{page}</div></WorkspaceShell>;
}
