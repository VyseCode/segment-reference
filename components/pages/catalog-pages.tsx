"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  Zap,
} from "lucide-react";
import { apiRequest, useApi } from "@/components/use-api";
import { Button, EmptyState, ErrorState, Field, LoadingState, Modal, ProductIcon, StatusBadge } from "@/components/ui";
import type { Destination, Source } from "@/lib/ui-types";

type SourceCategory = Source["category"];
type DestinationCategory = Destination["category"];

const sourceCategories: { value: SourceCategory; label: string }[] = [
  { value: "web", label: "Website" },
  { value: "mobile", label: "Mobile app" },
  { value: "server", label: "Server" },
  { value: "warehouse", label: "Warehouse" },
];
const destinationCategories: { value: DestinationCategory; label: string }[] = [
  { value: "analytics", label: "Analytics" },
  { value: "warehouse", label: "Warehouse" },
  { value: "marketing", label: "Marketing" },
  { value: "engagement", label: "Customer engagement" },
];

function categoryLabel(category: string) {
  return [...sourceCategories, ...destinationCategories].find((item) => item.value === category)?.label ?? category;
}

export function SourcesPage() {
  const router = useRouter();
  const { data: sources, loading, error, reload } = useApi<Source[]>("/api/sources");
  const [dialog, setDialog] = useState<Source | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | SourceCategory>("all");
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const filtered = useMemo(() => (sources ?? []).filter((source) => (
    (categoryFilter === "all" || source.category === categoryFilter) &&
    `${source.name} ${source.category}`.toLowerCase().includes(query.toLowerCase())
  )), [sources, query, categoryFilter]);

  async function saveSource(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setProblem("");
    try {
      const body = { name: String(form.get("name") ?? ""), category: String(form.get("category") ?? "web") };
      if (dialog && dialog !== "new") await apiRequest(`/api/sources/${dialog.id}`, { method: "PATCH", body });
      else await apiRequest("/api/sources", { method: "POST", body });
      setDialog(null);
      await reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not save source");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(source: Source) {
    try {
      await apiRequest(`/api/sources/${source.id}`, { method: "PATCH", body: { status: source.status === "active" ? "paused" : "active" } });
      await reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not update source");
    }
  }

  async function remove(source: Source) {
    if (!window.confirm(`Delete “${source.name}”? Routing rules using this source will also be removed.`)) return;
    try {
      await apiRequest(`/api/sources/${source.id}`, { method: "DELETE" });
      await reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not delete source");
    }
  }

  return (
    <div className="page-stack">
      <div className="catalog-toolbar">
        <div className="catalog-tabs"><button className={`catalog-tab ${categoryFilter === "all" ? "active" : ""}`} onClick={() => setCategoryFilter("all")}>All sources <span>{sources?.length ?? "—"}</span></button><button className={`catalog-tab ${categoryFilter === "web" ? "active" : ""}`} onClick={() => setCategoryFilter("web")}>Web <span>{sources?.filter((item) => item.category === "web").length ?? 0}</span></button><button className={`catalog-tab ${categoryFilter === "mobile" ? "active" : ""}`} onClick={() => setCategoryFilter("mobile")}>Mobile <span>{sources?.filter((item) => item.category === "mobile").length ?? 0}</span></button><button className={`catalog-tab ${categoryFilter === "server" ? "active" : ""}`} onClick={() => setCategoryFilter("server")}>Server</button><button className={`catalog-tab ${categoryFilter === "warehouse" ? "active" : ""}`} onClick={() => setCategoryFilter("warehouse")}>Warehouse</button></div>
        <div className="catalog-toolbar-actions">
          <label className="search-control"><Search size={15} /><input placeholder="Search sources" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>/</kbd></label>
          <Button variant="primary" icon={Plus} onClick={() => { setProblem(""); setDialog("new"); }}>Add source</Button>
        </div>
      </div>
      {problem && <div className="inline-error" role="alert">{problem}<button onClick={() => setProblem("")}>×</button></div>}
      {loading ? <LoadingState label="Loading sources…" /> : error ? <ErrorState message={error} retry={() => void reload()} /> : filtered.length === 0 ? (
        <EmptyState title={query ? "No matching sources" : "No sources yet"} description={query ? "Try another search." : "Connect an SDK, server, or warehouse to start collecting events."} action={!query ? <Button variant="primary" icon={Plus} onClick={() => setDialog("new")}>Add your first source</Button> : undefined} />
      ) : (
        <div className="catalog-grid">
          {filtered.map((source) => (
            <article className="catalog-card" key={source.id}>
              <div className="catalog-card-top">
                <ProductIcon name={source.icon} color={source.color} size={19} />
                <button className="subtle-icon" aria-label={`More options for ${source.name}`} onClick={() => setDialog(source)}><MoreHorizontal size={17} /></button>
              </div>
              <div className="catalog-card-title-row">
                <h2>{source.name}</h2><StatusBadge status={source.status} />
              </div>
              <p className="catalog-card-description">{categoryLabel(source.category)} source <span>·</span> {source.category === "web" ? "Browser SDK" : source.category === "mobile" ? "Mobile SDK" : source.category === "server" ? "Server-side" : "Warehouse sync"}</p>
              <div className="source-key-preview"><span className="key-prefix">Source ID</span><code>{source.id}</code><button aria-label={`Copy ${source.name} source ID`} onClick={() => void navigator.clipboard?.writeText(source.id)}><Check size={13} /></button></div>
              <div className="catalog-card-stats"><div><strong>{source.eventsToday.toLocaleString()}</strong><small>events today</small></div><div><strong>{source.lastSeen}</strong><small>last event</small></div></div>
              <div className="catalog-card-footer">
                <button className="card-link" onClick={() => router.push(`/events?sourceId=${source.id}`)}>View events <ArrowUpRight size={13} /></button>
                <div className="card-actions">
                  <button className={`switch ${source.status === "active" ? "on" : ""}`} role="switch" aria-checked={source.status === "active"} aria-label={`${source.status === "active" ? "Disable" : "Enable"} ${source.name}`} onClick={() => void toggle(source)}><span /></button>
                  <button className="mini-action" aria-label={`Rename ${source.name}`} onClick={() => { setProblem(""); setDialog(source); }}><Pencil size={14} /></button>
                  <button className="mini-action danger-action" aria-label={`Delete ${source.name}`} onClick={() => void remove(source)}><Trash2 size={14} /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <div className="catalog-footnote"><Zap size={14} /> Source IDs are stable demo identifiers. No real write keys or customer data are used.</div>
      {dialog && (
        <Modal title={dialog === "new" ? "Add a source" : "Edit source"} description="Configure a local source for sample event collection." onClose={() => setDialog(null)} footer={<><Button onClick={() => setDialog(null)}>Cancel</Button><Button variant="primary" form="source-form" type="submit" disabled={saving}>{saving ? "Saving…" : dialog === "new" ? "Create source" : "Save changes"}</Button></>}>
          <form id="source-form" className="modal-form" onSubmit={saveSource}>
            <Field label="Source name"><input name="name" required minLength={2} maxLength={70} defaultValue={dialog === "new" ? "" : dialog.name} placeholder="e.g. Marketing website" /></Field>
            <Field label="Source type"><select name="category" defaultValue={dialog === "new" ? "web" : dialog.category}>{sourceCategories.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}</select></Field>
            {problem && <div className="form-error">{problem}</div>}
            <p className="form-note">This source only affects local demo configuration. It does not initialize an SDK.</p>
          </form>
        </Modal>
      )}
    </div>
  );
}

export function DestinationsPage() {
  const router = useRouter();
  const destinationsApi = useApi<Destination[]>("/api/destinations");
  const sourcesApi = useApi<Source[]>("/api/sources");
  const { data: destinations, loading, error, reload } = destinationsApi;
  const [dialog, setDialog] = useState<Destination | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | DestinationCategory>("all");
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const filtered = useMemo(() => (destinations ?? []).filter((destination) => (
    (categoryFilter === "all" || destination.category === categoryFilter) &&
    `${destination.name} ${destination.category}`.toLowerCase().includes(query.toLowerCase())
  )), [destinations, query, categoryFilter]);

  async function saveDestination(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const sourceIds = form.getAll("sourceIds").map(String);
    setSaving(true);
    setProblem("");
    try {
      const body = { name: String(form.get("name") ?? ""), category: String(form.get("category") ?? "analytics"), sourceIds };
      if (dialog && dialog !== "new") await apiRequest(`/api/destinations/${dialog.id}`, { method: "PATCH", body });
      else await apiRequest("/api/destinations", { method: "POST", body });
      setDialog(null);
      await reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not save destination");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(destination: Destination) {
    try {
      await apiRequest(`/api/destinations/${destination.id}`, { method: "PATCH", body: { status: destination.status === "active" ? "paused" : "active" } });
      await reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not update destination");
    }
  }

  async function remove(destination: Destination) {
    if (!window.confirm(`Delete “${destination.name}”? Existing routing mappings will be updated.`)) return;
    try {
      await apiRequest(`/api/destinations/${destination.id}`, { method: "DELETE" });
      await reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not delete destination");
    }
  }

  return (
    <div className="page-stack">
      <div className="catalog-toolbar">
        <div className="catalog-tabs"><button className={`catalog-tab ${categoryFilter === "all" ? "active" : ""}`} onClick={() => setCategoryFilter("all")}>All destinations <span>{destinations?.length ?? "—"}</span></button><button className={`catalog-tab ${categoryFilter === "analytics" ? "active" : ""}`} onClick={() => setCategoryFilter("analytics")}>Analytics <span>{destinations?.filter((item) => item.category === "analytics").length ?? 0}</span></button><button className={`catalog-tab ${categoryFilter === "warehouse" ? "active" : ""}`} onClick={() => setCategoryFilter("warehouse")}>Warehouses <span>{destinations?.filter((item) => item.category === "warehouse").length ?? 0}</span></button><button className={`catalog-tab ${categoryFilter === "marketing" ? "active" : ""}`} onClick={() => setCategoryFilter("marketing")}>Marketing</button><button className={`catalog-tab ${categoryFilter === "engagement" ? "active" : ""}`} onClick={() => setCategoryFilter("engagement")}>Engagement</button></div>
        <div className="catalog-toolbar-actions">
          <label className="search-control"><Search size={15} /><input placeholder="Search destinations" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>/</kbd></label>
          <Button variant="primary" icon={Plus} onClick={() => { setProblem(""); setDialog("new"); }}>Add destination</Button>
        </div>
      </div>
      {problem && <div className="inline-error" role="alert">{problem}<button onClick={() => setProblem("")}>×</button></div>}
      {loading ? <LoadingState label="Loading destinations…" /> : error ? <ErrorState message={error} retry={() => void reload()} /> : filtered.length === 0 ? (
        <EmptyState title={query ? "No matching destinations" : "No destinations yet"} description={query ? "Try another search." : "Choose where events should be delivered."} action={!query ? <Button variant="primary" icon={Plus} onClick={() => setDialog("new")}>Add destination</Button> : undefined} />
      ) : (
        <div className="catalog-grid">
          {filtered.map((destination) => {
            const connectedSources = (sourcesApi.data ?? []).filter((source) => destination.sourceIds.includes(source.id));
            return (
              <article className="catalog-card destination-card" key={destination.id}>
                <div className="catalog-card-top"><ProductIcon name={destination.icon} color={destination.color} size={19} /><button className="subtle-icon" aria-label={`More options for ${destination.name}`} onClick={() => setDialog(destination)}><MoreHorizontal size={17} /></button></div>
                <div className="catalog-card-title-row"><h2>{destination.name}</h2><StatusBadge status={destination.status} /></div>
                <p className="catalog-card-description">{categoryLabel(destination.category)} destination <span>·</span> {connectedSources.length} connected source{connectedSources.length === 1 ? "" : "s"}</p>
                <div className="destination-quality"><div><strong>{destination.deliveryRate.toFixed(2)}%</strong><small>delivery success</small></div><div className="quality-indicator"><span style={{ width: `${Math.min(destination.deliveryRate, 100)}%` }} /></div></div>
                <div className="connected-source-list">{connectedSources.length ? connectedSources.slice(0, 3).map((source) => <span className="source-chip" key={source.id}><span style={{ background: source.color }} />{source.name}</span>) : <span className="muted-copy">No sources mapped yet</span>}</div>
                <div className="catalog-card-stats"><div><strong>{destination.eventsToday.toLocaleString()}</strong><small>events today</small></div><div><strong>{destination.status === "active" ? "Operational" : "Paused"}</strong><small>connection status</small></div></div>
                <div className="catalog-card-footer"><button className="card-link" onClick={() => router.push("/routing")}>Manage mappings <ArrowUpRight size={13} /></button><div className="card-actions"><button className={`switch ${destination.status === "active" ? "on" : ""}`} role="switch" aria-checked={destination.status === "active"} aria-label={`${destination.status === "active" ? "Disable" : "Enable"} ${destination.name}`} onClick={() => void toggle(destination)}><span /></button><button className="mini-action" aria-label={`Edit ${destination.name}`} onClick={() => { setProblem(""); setDialog(destination); }}><Pencil size={14} /></button><button className="mini-action danger-action" aria-label={`Delete ${destination.name}`} onClick={() => void remove(destination)}><Trash2 size={14} /></button></div></div>
              </article>
            );
          })}
        </div>
      )}
      <div className="catalog-footnote"><Zap size={14} /> Destination delivery is simulated using deterministic sample metrics. No third-party service is contacted.</div>
      {dialog && (
        <Modal title={dialog === "new" ? "Add a destination" : "Edit destination"} description="Map a local destination to the sources it should receive." onClose={() => setDialog(null)} footer={<><Button onClick={() => setDialog(null)}>Cancel</Button><Button variant="primary" form="destination-form" type="submit" disabled={saving}>{saving ? "Saving…" : dialog === "new" ? "Create destination" : "Save changes"}</Button></>}>
          <form id="destination-form" className="modal-form" onSubmit={saveDestination}>
            <Field label="Destination name"><input name="name" required minLength={2} maxLength={70} defaultValue={dialog === "new" ? "" : dialog.name} placeholder="e.g. Product analytics" /></Field>
            <Field label="Destination category"><select name="category" defaultValue={dialog === "new" ? "analytics" : dialog.category}>{destinationCategories.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}</select></Field>
            <fieldset className="checkbox-fieldset"><legend>Connected sources</legend>{sourcesApi.loading ? <small>Loading sources…</small> : sourcesApi.error ? <small className="form-error">{sourcesApi.error}</small> : (sourcesApi.data ?? []).map((source) => <label className="check-row" key={source.id}><input name="sourceIds" type="checkbox" value={source.id} defaultChecked={dialog !== "new" && dialog.sourceIds.includes(source.id)} /><ProductIcon name={source.icon} color={source.color} size={14} /><span>{source.name}</span></label>)}</fieldset>
            {problem && <div className="form-error">{problem}</div>}
            <p className="form-note">Connections are configuration only; events remain local sample fixtures.</p>
          </form>
        </Modal>
      )}
    </div>
  );
}
