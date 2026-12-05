"use client";

import Link from "next/link";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  CircleCheck,
  ExternalLink,
  MoreHorizontal,
  Plus,
} from "lucide-react";
import { useApi } from "@/components/use-api";
import { Badge, Button, ErrorState, LoadingState, ProductIcon, StatusBadge } from "@/components/ui";
import type { EventItem, Overview, Source } from "@/lib/ui-types";
import { sampleEvents } from "@/lib/fixtures";

const formatNumber = new Intl.NumberFormat("en-US");

function EventsChart({ values }: { values: Overview["usageByDay"] }) {
  const max = Math.max(...values.map((entry) => entry.count));
  const points = values.map((entry, index) => {
    const x = 26 + index * 55;
    const y = 124 - (entry.count / max) * 92;
    return `${x},${y}`;
  }).join(" ");
  return (
    <div className="volume-chart">
      <div className="chart-labels"><span>60k</span><span>40k</span><span>20k</span><span>0</span></div>
      <svg viewBox="0 0 390 142" role="img" aria-label="Events received per day over the last seven days">
        <defs>
          <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#0ca88f" stopOpacity=".18" />
            <stop offset="1" stopColor="#0ca88f" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[32, 63, 94, 125].map((y) => <line key={y} x1="20" x2="380" y1={y} y2={y} stroke="#edf1f2" strokeDasharray={y === 125 ? "0" : "4 5"} />)}
        <polygon points={`20,130 ${points} 380,130`} fill="url(#chartFill)" />
        <polyline points={points} fill="none" stroke="#0ca88f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {values.map((entry, index) => {
          const x = 26 + index * 55;
          const y = 124 - (entry.count / max) * 92;
          return <circle key={entry.day} cx={x} cy={y} r={index === values.length - 1 ? 4 : 2.5} fill="white" stroke="#0ca88f" strokeWidth="2" />;
        })}
      </svg>
      <div className="chart-days">{values.map((entry) => <span key={entry.day}>{entry.day}</span>)}</div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  change,
  foot,
  color,
  children,
}: {
  label: string;
  value: string;
  change?: string;
  foot: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <div className="metric-card">
      <div className="metric-head"><span className="metric-dot" style={{ background: color }} />{label}<button className="subtle-icon"><MoreHorizontal size={16} /></button></div>
      <div className="metric-value">{value}{change && <span className="metric-change"><ArrowUpRight size={13} />{change}</span>}</div>
      <div className="metric-foot">{foot}</div>
      <div className="metric-spark">{children}</div>
    </div>
  );
}

function TinySparkline({ color, down = false }: { color: string; down?: boolean }) {
  return (
    <svg viewBox="0 0 128 34" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={down ? "0,7 18,15 36,13 54,21 72,17 90,26 108,22 128,30" : "0,27 18,18 36,23 54,10 72,15 90,6 108,12 128,3"} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function OverviewPage() {
  const overview = useApi<Overview>("/api/overview");
  const sources = useApi<Source[]>("/api/sources");

  if (overview.loading) return <LoadingState />;
  if (overview.error || !overview.data) return <ErrorState message={overview.error || "Could not load overview"} retry={() => void overview.reload()} />;
  const data = overview.data;
  const events = sampleEvents.slice(0, 5) as EventItem[];

  return (
    <div className="page-stack">
      <div className="overview-toolbar">
        <div className="live-label"><span className="pulse-dot" /> LIVE PIPELINE <span className="toolbar-separator">·</span> Last refreshed just now</div>
        <div className="toolbar-actions">
          <button className="select-control">Last 7 days <ChevronRight className="rotate-90" size={14} /></button>
          <Link className="button button-primary button-small" href="/sources"><Plus size={14} /> Add source</Link>
        </div>
      </div>

      <section className="metric-grid" aria-label="Workspace metrics">
        <MetricCard label="Events this month" value="382.4k" change="+12.8%" foot="vs. previous 7 days" color="#00a88f"><TinySparkline color="#00a88f" /></MetricCard>
        <MetricCard label="Connected sources" value={`${data.activeSources}`} foot={`${data.totalSources} sources in workspace`} color="#5375e9"><TinySparkline color="#5375e9" /></MetricCard>
        <MetricCard label="Active destinations" value={`${data.activeDestinations}`} foot={`${data.totalDestinations} destinations connected`} color="#9170d5"><TinySparkline color="#9170d5" /></MetricCard>
        <MetricCard label="Delivery rate" value={`${data.deliveryRate}%`} foot="Across active destinations" color="#e2a53a"><TinySparkline color="#e2a53a" down /></MetricCard>
      </section>

      <section className="dashboard-grid dashboard-grid-main">
        <article className="panel chart-panel">
          <div className="panel-header">
            <div><h2>Event volume</h2><p>Events received across all sources</p></div>
            <button className="subtle-icon" aria-label="More chart options"><MoreHorizontal size={18} /></button>
          </div>
          <div className="chart-summary"><strong>382,409</strong><span className="summary-positive"><ArrowUpRight size={14} /> 12.8%</span><small>events in the last 7 days</small></div>
          <EventsChart values={data.usageByDay} />
        </article>
        <article className="panel pipeline-panel">
          <div className="panel-header">
            <div><h2>Pipeline health</h2><p>Destination delivery status</p></div>
            <Link className="text-link" href="/connections">View all <ChevronRight size={14} /></Link>
          </div>
          <div className="health-score">
            <div className="health-ring"><span>99.9<small>%</small></span></div>
            <div><strong>All systems operational</strong><small>Last checked moments ago</small></div>
          </div>
          <div className="health-destinations">
            {(data.connections ?? []).slice(0, 4).map((destination, index) => (
              <div className="health-row" key={destination.id}>
                <ProductIcon name={["bar-chart-3", "chart-no-axes-combined", "database", "send"][index]} color={["#e5a528", "#4569e8", "#4789ef", "#dd6e53"][index]} size={15} />
                <span>{destination.name}</span>
                <span className="health-rate">{destination.status === "active" ? `${destination.deliveryRate}%` : "Paused"}</span>
                <StatusBadge status={destination.status === "active" ? "healthy" : "paused"} />
              </div>
            ))}
          </div>
          <Link className="panel-footer-link" href="/connections">See connection status <ArrowUpRight size={14} /></Link>
        </article>
      </section>

      <section className="dashboard-grid dashboard-grid-lower">
        <article className="panel source-performance-panel">
          <div className="panel-header">
            <div><h2>Sources</h2><p>Event volume by source, today</p></div>
            <Link className="text-link" href="/sources">Manage <ChevronRight size={14} /></Link>
          </div>
          {sources.loading ? <div className="inline-loading">Loading sources…</div> : sources.error ? <div className="inline-error">{sources.error}</div> : (
            <div className="source-bars">
              {(sources.data ?? []).slice(0, 4).map((source) => {
                const max = Math.max(...(sources.data ?? []).map((item) => item.eventsToday), 1);
                return (
                  <div className="source-bar-row" key={source.id}>
                    <ProductIcon name={source.icon} color={source.color} size={15} />
                    <span className="source-bar-name">{source.name}</span>
                    <div className="source-bar-track"><span style={{ width: `${Math.max(source.eventsToday / max * 100, 2)}%`, background: source.color }} /></div>
                    <strong>{formatNumber.format(source.eventsToday)}</strong>
                  </div>
                );
              })}
            </div>
          )}
          <div className="source-card-footer"><CircleCheck size={14} /> Sources are receiving events <Link href="/events">Inspect activity <ArrowUpRight size={12} /></Link></div>
        </article>
        <article className="panel recent-panel">
          <div className="panel-header">
            <div><h2>Recent events</h2><p>Latest activity from your sources</p></div>
            <Link className="text-link" href="/events">Open debugger <ChevronRight size={14} /></Link>
          </div>
          <div className="recent-event-list">
            {events.map((event) => (
              <div className="recent-event-row" key={event.id}>
                <span className="event-activity-mark"><Activity size={14} /></span>
                <span className="recent-event-copy"><strong>{event.event}</strong><small>{event.sourceName} <span>·</span> {event.userId}</small></span>
                <time>just now</time>
              </div>
            ))}
          </div>
          <Link className="panel-footer-link" href="/events">View all events <ArrowUpRight size={14} /></Link>
        </article>
      </section>

      <section className="workspace-nudge">
        <div className="nudge-icon"><ExternalLink size={17} /></div>
        <div><strong>Build your customer data foundation</strong><p>Connect a source, define your events, and send clean data downstream.</p></div>
        <div className="nudge-steps"><Badge tone="green">1 source connected</Badge><Badge tone="blue">{data.trackingPlans} tracking plans</Badge><Badge tone="purple">{data.activeRules} active routes</Badge></div>
        <Link className="nudge-link" href="/routing">Explore routing <ArrowUpRight size={14} /></Link>
      </section>
    </div>
  );
}
