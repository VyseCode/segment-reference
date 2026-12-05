"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  ChevronDown,
  CircleHelp,
  Clock3,
  Copy,
  Filter,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useApi } from "@/components/use-api";
import { Badge, Button, EmptyState, ErrorState, LoadingState, ProductIcon } from "@/components/ui";
import type { EventItem, Source } from "@/lib/ui-types";
import { sampleEvents } from "@/lib/fixtures";

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "UTC" });
}

export function EventsPage({ initialQuery = "", initialSource = "all" }: { initialQuery?: string; initialSource?: string }) {
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [sourceFilter, setSourceFilter] = useState(initialSource || "all");
  const [eventFilter, setEventFilter] = useState("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [view, setView] = useState<"properties" | "json">("properties");
  const [copied, setCopied] = useState(false);
  const searchPath = useMemo(() => `/api/events?q=${encodeURIComponent(query)}&sourceId=${encodeURIComponent(sourceFilter)}&event=${encodeURIComponent(eventFilter)}`, [query, sourceFilter, eventFilter]);
  const eventsApi = useApi<{ data: EventItem[]; count: number; fixtureOnly: true }>(searchPath);
  const sourcesApi = useApi<Source[]>("/api/sources");
  const events = eventsApi.data?.data ?? [];
  const selected = events.find((event) => event.id === selectedId) ?? events[0];

  useEffect(() => {
    if (events.length && !events.some((event) => event.id === selectedId)) setSelectedId(events[0].id);
  }, [events, selectedId]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery(queryInput.trim());
  }

  async function copyPayload() {
    if (!selected) return;
    await navigator.clipboard?.writeText(JSON.stringify(selected, null, 2));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="page-stack">
      <div className="event-debugger-toolbar">
        <form className="event-search-form" onSubmit={submitSearch}>
          <Search size={16} />
          <input aria-label="Search events and properties" placeholder="Search events, properties, or user ID…" value={queryInput} onChange={(event) => setQueryInput(event.target.value)} />
          {queryInput && <button type="button" className="clear-search" aria-label="Clear search" onClick={() => { setQueryInput(""); setQuery(""); }}>×</button>}
          <kbd>⌘ K</kbd>
        </form>
        <label className="event-source-select"><Filter size={14} /><select aria-label="Filter by source" value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}><option value="all">All sources</option>{(sourcesApi.data ?? []).map((source) => <option value={source.id} key={source.id}>{source.name}</option>)}</select><ChevronDown size={14} /></label>
        <button className={`filter-button ${filterOpen ? "active" : ""}`} onClick={() => setFilterOpen(!filterOpen)}><SlidersHorizontal size={15} /> Filters <span className="filter-count">{eventFilter === "all" ? "0" : "1"}</span></button>
      </div>
      {filterOpen && <div className="event-filter-popover"><label>Event name<select aria-label="Filter by event" value={eventFilter} onChange={(event) => setEventFilter(event.target.value)}><option value="all">All events</option>{Array.from(new Set(sampleEvents.map((item) => item.event))).sort().map((eventName) => <option value={eventName} key={eventName}>{eventName}</option>)}</select></label><button onClick={() => { setEventFilter("all"); setSourceFilter("all"); }}>Clear filters</button></div>}

      <div className="debugger-summary">
        <div className="live-label"><span className="pulse-dot" /> STREAMING <span className="toolbar-separator">·</span> Sample events, last 15 minutes</div>
        <div className="debugger-count"><strong>{eventsApi.data?.count ?? 0}</strong> events <span>·</span> updated just now <button aria-label="About sample events" title="These event records are local fixtures only"><CircleHelp size={14} /></button></div>
      </div>

      {eventsApi.loading ? <LoadingState label="Loading event stream…" /> : eventsApi.error ? <ErrorState message={eventsApi.error} retry={() => void eventsApi.reload()} /> : events.length === 0 ? (
        <EmptyState title="No events match your search" description="Try a different event, source, property, or user identifier." action={<Button onClick={() => { setQueryInput(""); setQuery(""); setSourceFilter("all"); setEventFilter("all"); }}>Clear filters</Button>} />
      ) : (
        <section className="debugger-layout">
          <div className="panel event-stream-panel">
            <div className="stream-panel-header"><span>EVENT</span><span>SOURCE</span><span>USER</span><span>TIME</span></div>
            <div className="event-stream-list" role="list">
              {events.map((event) => {
                const source = sourcesApi.data?.find((item) => item.id === event.sourceId);
                return (
                  <button className={`event-stream-row ${selected?.id === event.id ? "selected" : ""}`} onClick={() => setSelectedId(event.id)} key={event.id} role="listitem">
                    <span className="stream-event-name"><span className="event-type-dot" /><strong>{event.event}</strong><small>{Object.keys(event.properties).length} properties</small></span>
                    <span className="stream-source"><ProductIcon name={source?.icon ?? "globe"} color={source?.color ?? "#0ca88f"} size={14} />{event.sourceName}</span>
                    <code className="stream-user">{event.userId}</code>
                    <time>{formatTime(event.occurredAt)}</time>
                  </button>
                );
              })}
            </div>
            <div className="stream-footer"><span>Showing {events.length} of 12 fixture events</span><span className="fixture-pill"><span /> Local fixtures only</span></div>
          </div>

          {selected && (
            <aside className="panel event-detail-panel">
              <div className="event-detail-heading">
                <div className="event-detail-icon"><Activity size={17} /></div>
                <div><h2>{selected.event}</h2><p>{selected.sourceName} <span>·</span> {formatTime(selected.occurredAt)} UTC</p></div>
                <button className="subtle-icon" aria-label="Copy event payload" onClick={() => void copyPayload()}><Copy size={15} /></button>
              </div>
              <div className="event-detail-meta"><span>USER ID</span><code>{selected.userId}</code><Badge tone="green">Delivered</Badge></div>
              <div className="detail-tabs"><button className={view === "properties" ? "active" : ""} onClick={() => setView("properties")}>Properties <span>{Object.keys(selected.properties).length}</span></button><button className={view === "json" ? "active" : ""} onClick={() => setView("json")}>Raw JSON</button></div>
              {view === "properties" ? (
                <div className="property-table">
                  {Object.entries(selected.properties).map(([key, value]) => <div className="property-row" key={key}><code>{key}</code><span>{typeof value === "boolean" ? <Badge tone={value ? "green" : "neutral"}>{String(value)}</Badge> : <strong>{String(value)}</strong>}</span><small>{typeof value}</small></div>)}
                </div>
              ) : (
                <pre className="json-payload">{JSON.stringify({ type: selected.event, userId: selected.userId, properties: selected.properties }, null, 2)}</pre>
              )}
              <div className="detail-footer"><Clock3 size={13} /> Received {formatTime(selected.occurredAt)} UTC {copied && <span className="copy-confirm">Copied</span>}</div>
            </aside>
          )}
        </section>
      )}
      <div className="catalog-footnote"><Activity size={14} /> The debugger replays static, synthetic events. Nothing is transmitted or ingested.</div>
    </div>
  );
}
