"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Clock3,
  RefreshCw,
  ShieldCheck,
  Waypoints,
} from "lucide-react";
import { useApi } from "@/components/use-api";
import { Badge, Button, ErrorState, LoadingState, ProductIcon, StatusBadge } from "@/components/ui";
import type { Overview, Source } from "@/lib/ui-types";

export function ConnectionsPage() {
  const overviewApi = useApi<Overview>("/api/overview");
  const sourcesApi = useApi<Source[]>("/api/sources");
  const [checked, setChecked] = useState("just now");
  const [refreshing, setRefreshing] = useState(false);

  async function refresh() {
    setRefreshing(true);
    await Promise.all([overviewApi.reload(), sourcesApi.reload()]);
    setChecked(new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }));
    setRefreshing(false);
  }

  if (overviewApi.loading || sourcesApi.loading) return <LoadingState label="Checking connection status…" />;
  if (overviewApi.error) return <ErrorState message={overviewApi.error} retry={() => void refresh()} />;
  const overview = overviewApi.data;
  if (!overview) return <ErrorState message="Connection data is unavailable" retry={() => void refresh()} />;
  const activeConnections = overview.connections.filter((connection) => connection.status === "active");
  const pausedConnections = overview.connections.filter((connection) => connection.status !== "active");

  return (
    <div className="page-stack">
      <div className="connections-toolbar">
        <div className="status-summary"><span className="status-summary-icon"><CheckCircle2 size={18} /></span><div><strong>All systems operational</strong><small>Last checked {checked} · Local status simulation</small></div></div>
        <Button icon={RefreshCw} size="small" onClick={() => void refresh()} disabled={refreshing}>{refreshing ? "Checking…" : "Refresh status"}</Button>
      </div>
      <div className="connection-metric-grid">
        <div className="connection-metric"><small>Healthy destinations</small><strong>{activeConnections.length}<span> / {overview.connections.length}</span></strong><div><span className="metric-ok"><CheckCircle2 size={13} />All active connections are healthy</span></div></div>
        <div className="connection-metric"><small>Events delivered today</small><strong>{overview.routedEvents.toLocaleString()}</strong><div><span className="metric-ok"><ArrowDownRight size={13} />Across active routes</span></div></div>
        <div className="connection-metric"><small>Average delivery rate</small><strong>{overview.deliveryRate}<span>%</span></strong><div><span className="metric-ok"><ShieldCheck size={13} />Within expected range</span></div></div>
      </div>

      <section className="panel connections-panel">
        <div className="panel-header"><div><h2>Destination connections</h2><p>Delivery health by destination</p></div><Badge tone="green"><span className="badge-dot" />{activeConnections.length} healthy</Badge></div>
        <div className="connections-table-head"><span>DESTINATION</span><span>STATUS</span><span>DELIVERY RATE</span><span>EVENTS TODAY</span><span>LAST CHECK</span></div>
        <div className="connections-table">
          {overview.connections.map((connection, index) => {
            const isActive = connection.status === "active";
            return (
              <div className="connections-table-row" key={connection.id}>
                <div className="connection-destination-cell"><ProductIcon name={["bar-chart-3", "chart-no-axes-combined", "database", "send", "megaphone"][index] ?? "database"} color={["#e5a528", "#4569e8", "#4789ef", "#dd6e53", "#3975d5"][index] ?? "#437adb"} size={16} /><strong>{connection.name}</strong></div>
                <div><StatusBadge status={isActive ? "healthy" : "paused"} /></div>
                <div className="delivery-rate-cell"><strong>{isActive ? `${connection.deliveryRate}%` : "—"}</strong><div className="mini-rate-track"><span style={{ width: `${isActive ? connection.deliveryRate : 0}%` }} /></div></div>
                <div className="connection-event-count">{connection.eventsToday.toLocaleString()}</div>
                <div className="last-check-cell"><Clock3 size={13} />{isActive ? "A few seconds ago" : "Paused by workspace"}</div>
              </div>
            );
          })}
        </div>
        {pausedConnections.length > 0 && <div className="paused-connection-note"><CircleAlert size={14} /><span>{pausedConnections.length} destination{pausedConnections.length === 1 ? "" : "s"} paused. Paused destinations do not receive simulated events.</span></div>}
      </section>

      <section className="panel source-health-panel">
        <div className="panel-header"><div><h2>Source activity</h2><p>Incoming event flow from connected sources</p></div><span className="live-label"><span className="pulse-dot" /> RECENT</span></div>
        <div className="source-health-list">
          {(sourcesApi.data ?? []).map((source) => (
            <div className="source-health-row" key={source.id}>
              <ProductIcon name={source.icon} color={source.color} size={16} />
              <div className="source-health-name"><strong>{source.name}</strong><small>{source.category} source</small></div>
              <div className="source-health-track"><span style={{ width: `${source.status === "active" ? Math.min(source.eventsToday / 18420 * 100, 100) : 0}%`, background: source.color }} /></div>
              <strong className="source-health-count">{source.eventsToday.toLocaleString()} <small>events</small></strong>
              <StatusBadge status={source.status === "active" ? "healthy" : "paused"} />
              <span className="source-last-seen">{source.lastSeen}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="connection-flow-note"><Waypoints size={16} /><span>Connections report local demo configuration and fixture-based telemetry only.</span><ArrowRight size={14} /><span>No destination APIs are contacted.</span></div>
    </div>
  );
}
