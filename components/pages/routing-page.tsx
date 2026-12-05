"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ChevronDown,
  GitBranch,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { apiRequest, useApi } from "@/components/use-api";
import { Badge, Button, EmptyState, ErrorState, Field, LoadingState, Modal, ProductIcon } from "@/components/ui";
import type { Destination, RoutingRule, Source } from "@/lib/ui-types";

const operators = [
  { value: "exists", label: "exists" },
  { value: "equals", label: "equals" },
  { value: "contains", label: "contains" },
  { value: "greater_than", label: "greater than" },
] as const;
const emptyRules: RoutingRule[] = [];

function parseMappings(value: string) {
  if (!value.trim()) return [];
  return value.split(",").map((mapping) => {
    const [from, to] = mapping.split(":").map((part) => part.trim());
    if (!from || !to) throw new Error("Mappings use source:destination pairs, e.g. userId:user_id");
    return { from, to };
  });
}

export function RoutingPage() {
  const rulesApi = useApi<RoutingRule[]>("/api/rules");
  const sourcesApi = useApi<Source[]>("/api/sources");
  const destinationsApi = useApi<Destination[]>("/api/destinations");
  const [dialog, setDialog] = useState<RoutingRule | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "active" | "paused">("all");
  const rules = rulesApi.data ?? emptyRules;
  const visible = useMemo(() => rules.filter((rule) => filterMode === "all" || (filterMode === "active" ? rule.enabled : !rule.enabled)), [rules, filterMode]);

  async function saveRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const destinationIds = form.getAll("destinationIds").map(String);
    setBusy(true);
    setProblem("");
    try {
      const operator = String(form.get("operator") ?? "exists") as RoutingRule["filter"]["operator"];
      const body = {
        name: String(form.get("name") ?? ""),
        sourceId: String(form.get("sourceId") ?? ""),
        event: String(form.get("event") ?? ""),
        filter: {
          property: String(form.get("property") ?? ""),
          operator,
          value: String(form.get("value") ?? ""),
        },
        destinationIds,
        mappings: parseMappings(String(form.get("mappings") ?? "")),
      };
      if (dialog && dialog !== "new") await apiRequest(`/api/rules/${dialog.id}`, { method: "PATCH", body });
      else await apiRequest("/api/rules", { method: "POST", body });
      setDialog(null);
      await rulesApi.reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not save routing rule");
    } finally {
      setBusy(false);
    }
  }

  async function toggleRule(rule: RoutingRule) {
    try {
      await apiRequest(`/api/rules/${rule.id}`, { method: "PATCH", body: { enabled: !rule.enabled } });
      await rulesApi.reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not update rule");
    }
  }

  async function deleteRule(rule: RoutingRule) {
    if (!window.confirm(`Delete routing rule “${rule.name}”?`)) return;
    try {
      await apiRequest(`/api/rules/${rule.id}`, { method: "DELETE" });
      await rulesApi.reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not delete rule");
    }
  }

  if (rulesApi.loading || sourcesApi.loading || destinationsApi.loading) return <LoadingState label="Loading routing workspace…" />;
  if (rulesApi.error) return <ErrorState message={rulesApi.error} retry={() => void rulesApi.reload()} />;

  return (
    <div className="page-stack">
      <div className="routing-overview-strip">
        <div className="routing-flow-symbol"><GitBranch size={19} /></div>
        <div className="routing-overview-copy"><strong>Event routing</strong><span>Route events from sources to destinations with filters and property mappings.</span></div>
        <div className="routing-overview-stats"><span><strong>{rules.filter((rule) => rule.enabled).length}</strong> active rules</span><span className="routing-stat-divider" /><span><strong>{rules.reduce((sum, rule) => sum + rule.destinationIds.length, 0)}</strong> destination mappings</span></div>
        <Button variant="primary" icon={Plus} onClick={() => { setProblem(""); setDialog("new"); }}>Create rule</Button>
      </div>
      {problem && <div className="inline-error" role="alert">{problem}<button onClick={() => setProblem("")}>×</button></div>}
      {sourcesApi.error && <div className="inline-error">{sourcesApi.error}</div>}
      {destinationsApi.error && <div className="inline-error">{destinationsApi.error}</div>}
      <div className="routing-toolbar">
        <div><h2>Routing rules</h2><p>Rules are evaluated against local event fixtures.</p></div>
        <label className="select-control"><SlidersHorizontal size={14} /><select value={filterMode} onChange={(event) => setFilterMode(event.target.value as typeof filterMode)}><option value="all">All rules</option><option value="active">Enabled</option><option value="paused">Paused</option></select><ChevronDown size={14} /></label>
      </div>
      {visible.length === 0 ? <EmptyState title={filterMode === "all" ? "No routing rules yet" : "No rules in this view"} description="Add a rule to map source events to downstream destinations." action={<Button variant="primary" icon={Plus} onClick={() => setDialog("new")}>Create routing rule</Button>} /> : (
        <div className="panel routing-table-wrap">
          <div className="routing-table-header"><span>RULE</span><span>WHEN</span><span>DESTINATIONS</span><span>EVENTS ROUTED</span><span>STATUS</span><span /></div>
          <div className="routing-list">
            {visible.map((rule) => {
              const source = sourcesApi.data?.find((item) => item.id === rule.sourceId);
              const targets = (destinationsApi.data ?? []).filter((item) => rule.destinationIds.includes(item.id));
              return (
                <article className={`routing-row ${!rule.enabled ? "is-paused" : ""}`} key={rule.id}>
                  <div className="routing-rule-name"><span className="rule-type-icon"><GitBranch size={15} /></span><span><strong>{rule.name}</strong><small>{source?.name ?? "Unknown source"} <ArrowRight size={11} /> {rule.event}</small></span></div>
                  <div className="routing-condition"><span className="condition-event">{rule.event}</span>{rule.filter.property && <span className="condition-filter"><code>{rule.filter.property}</code> {operators.find((operator) => operator.value === rule.filter.operator)?.label}{rule.filter.value ? ` “${rule.filter.value}”` : ""}</span>}</div>
                  <div className="routing-destinations">{targets.slice(0, 3).map((destination) => <span className="routing-destination-chip" key={destination.id}><ProductIcon name={destination.icon} color={destination.color} size={12} />{destination.name}</span>)}{targets.length > 3 && <Badge tone="neutral">+{targets.length - 3}</Badge>}{targets.length === 0 && <span className="muted-copy">No destinations</span>}</div>
                  <div className="routing-events-count">{rule.eventsRouted.toLocaleString()}<small>today</small></div>
                  <div className="routing-status"><span className={`routing-state-dot ${rule.enabled ? "on" : ""}`} />{rule.enabled ? "Enabled" : "Paused"}</div>
                  <div className="routing-actions"><button className={`switch ${rule.enabled ? "on" : ""}`} role="switch" aria-checked={rule.enabled} aria-label={`${rule.enabled ? "Disable" : "Enable"} ${rule.name}`} onClick={() => void toggleRule(rule)}><span /></button><button className="mini-action" aria-label={`Edit ${rule.name}`} onClick={() => { setProblem(""); setDialog(rule); }}><Pencil size={14} /></button><button className="mini-action danger-action" aria-label={`Delete ${rule.name}`} onClick={() => void deleteRule(rule)}><Trash2 size={14} /></button></div>
                </article>
              );
            })}
          </div>
          <div className="routing-table-footer"><span>{visible.length} rule{visible.length === 1 ? "" : "s"}</span><span><span className="fixture-pill"><span /> Simulation only</span> No events are sent to external APIs</span></div>
        </div>
      )}
      <div className="routing-note"><span className="routing-note-icon">i</span><div><strong>Event filtering and transformations stay local</strong><p>Rules configure a simulated pipeline using static demo events. Destinations are not contacted and event counts are deterministic.</p></div></div>
      {dialog && (
        <Modal title={dialog === "new" ? "Create routing rule" : "Edit routing rule"} description="Choose a source event, optional filter, and destination mappings." onClose={() => setDialog(null)} footer={<><Button onClick={() => setDialog(null)}>Cancel</Button><Button variant="primary" form="routing-rule-form" type="submit" disabled={busy}>{busy ? "Saving…" : dialog === "new" ? "Create rule" : "Save changes"}</Button></>}>
          <form id="routing-rule-form" className="modal-form" onSubmit={saveRule}>
            <Field label="Rule name"><input name="name" required minLength={2} defaultValue={dialog === "new" ? "" : dialog.name} placeholder="e.g. Purchases to analytics" /></Field>
            <div className="form-two-col">
              <Field label="Source"><select name="sourceId" required defaultValue={dialog === "new" ? "" : dialog.sourceId}><option value="" disabled>Select source</option>{(sourcesApi.data ?? []).map((source) => <option value={source.id} key={source.id}>{source.name}</option>)}</select></Field>
              <Field label="Event name"><input name="event" required minLength={2} defaultValue={dialog === "new" ? "" : dialog.event} placeholder="Order Completed" /></Field>
            </div>
            <div className="form-section-label">Filter condition <span>Optional</span></div>
            <div className="filter-builder">
              <Field label="Property"><input name="property" defaultValue={dialog === "new" ? "" : dialog.filter.property} placeholder="total" /></Field>
              <Field label="Operator"><select name="operator" defaultValue={dialog === "new" ? "exists" : dialog.filter.operator}>{operators.map((operator) => <option value={operator.value} key={operator.value}>{operator.label}</option>)}</select></Field>
              <Field label="Value"><input name="value" defaultValue={dialog === "new" ? "" : dialog.filter.value} placeholder="0" /></Field>
            </div>
            <fieldset className="checkbox-fieldset"><legend>Send to destinations <span className="required-mark">*</span></legend>{(destinationsApi.data ?? []).map((destination) => <label className="check-row" key={destination.id}><input type="checkbox" name="destinationIds" value={destination.id} defaultChecked={dialog !== "new" && dialog.destinationIds.includes(destination.id)} /><ProductIcon name={destination.icon} color={destination.color} size={14} /><span>{destination.name}</span><small>{destination.status === "active" ? "Active" : "Paused"}</small></label>)}</fieldset>
            <Field label="Property mappings" hint="Comma-separated source:destination pairs; leave blank to keep names unchanged."><input name="mappings" defaultValue={dialog === "new" ? "" : dialog.mappings.map((mapping) => `${mapping.from}:${mapping.to}`).join(", ")} placeholder="userId:user_id, productId:product_id" /></Field>
            {problem && <div className="form-error">{problem}</div>}
          </form>
        </Modal>
      )}
    </div>
  );
}
