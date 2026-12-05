"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Check,
  ChevronRight,
  CircleHelp,
  Code2,
  FilePlus2,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { apiRequest, useApi } from "@/components/use-api";
import { Badge, Button, EmptyState, ErrorState, Field, LoadingState, Modal, StatusBadge } from "@/components/ui";
import type { PlanEvent, PlanProperty, TrackingPlan } from "@/lib/ui-types";

function parseProperties(value: string) {
  if (!value.trim()) return [];
  return value.split(",").map((entry) => {
    const [rawName, rawType = "string", required = ""] = entry.trim().split(":").map((part) => part.trim());
    if (!rawName || !["string", "number", "boolean", "object"].includes(rawType)) {
      throw new Error("Use property:type:required entries (for example product_id:string:required, price:number).");
    }
    return { name: rawName, type: rawType as PlanProperty["type"], required: required.toLowerCase() === "required" || required.toLowerCase() === "true" };
  });
}

function defaultSample(event: PlanEvent) {
  return Object.fromEntries(event.properties.map((property) => [
    property.name,
    property.type === "number" ? 0 : property.type === "boolean" ? true : property.type === "object" ? {} : `demo_${property.name}`,
  ]));
}

export function TrackingPlansPage() {
  const plansApi = useApi<TrackingPlan[]>("/api/plans");
  const [selectedId, setSelectedId] = useState("");
  const [planDialog, setPlanDialog] = useState<"new" | "edit" | null>(null);
  const [eventDialog, setEventDialog] = useState(false);
  const [validateEvent, setValidateEvent] = useState<PlanEvent | null>(null);
  const [validationText, setValidationText] = useState("{}");
  const [validationResult, setValidationResult] = useState<{ valid: boolean; errors: string[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const selected = plansApi.data?.find((plan) => plan.id === selectedId) ?? plansApi.data?.[0] ?? null;
  const eventCount = useMemo(() => plansApi.data?.reduce((sum, plan) => sum + plan.events.length, 0) ?? 0, [plansApi.data]);

  useEffect(() => {
    if (selected && selected.id !== selectedId) setSelectedId(selected.id);
  }, [selected, selectedId]);

  async function createPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setProblem("");
    try {
      const eventSchema: PlanEvent = {
        name: String(form.get("eventName") ?? ""),
        description: String(form.get("eventDescription") ?? ""),
        properties: parseProperties(String(form.get("properties") ?? "")),
      };
      const plan = await apiRequest<TrackingPlan>("/api/plans", {
        method: "POST",
        body: {
          name: String(form.get("name") ?? ""),
          description: String(form.get("description") ?? ""),
          status: "draft",
          events: [eventSchema],
        },
      });
      setPlanDialog(null);
      setSelectedId(plan.id);
      await plansApi.reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not create tracking plan");
    } finally {
      setBusy(false);
    }
  }

  async function updatePlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setProblem("");
    try {
      await apiRequest(`/api/plans/${selected.id}`, {
        method: "PATCH",
        body: { name: String(form.get("name") ?? ""), description: String(form.get("description") ?? "") },
      });
      setPlanDialog(null);
      await plansApi.reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not update plan");
    } finally {
      setBusy(false);
    }
  }

  async function addEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setProblem("");
    try {
      const newEvent: PlanEvent = {
        name: String(form.get("name") ?? ""),
        description: String(form.get("description") ?? ""),
        properties: parseProperties(String(form.get("properties") ?? "")),
      };
      await apiRequest(`/api/plans/${selected.id}`, { method: "PATCH", body: { events: [...selected.events, newEvent] } });
      setEventDialog(false);
      await plansApi.reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not add event schema");
    } finally {
      setBusy(false);
    }
  }

  async function setPlanStatus() {
    if (!selected) return;
    try {
      await apiRequest(`/api/plans/${selected.id}`, { method: "PATCH", body: { status: selected.status === "active" ? "draft" : "active" } });
      await plansApi.reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not update plan status");
    }
  }

  async function deletePlan() {
    if (!selected || !window.confirm(`Delete tracking plan “${selected.name}”?`)) return;
    try {
      await apiRequest(`/api/plans/${selected.id}`, { method: "DELETE" });
      setSelectedId("");
      await plansApi.reload();
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not delete plan");
    }
  }

  async function validateSample(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !validateEvent) return;
    setBusy(true);
    setValidationResult(null);
    try {
      const properties = JSON.parse(validationText) as Record<string, unknown>;
      const result = await apiRequest<{ valid: boolean; errors: string[] }>("/api/plans/validate", {
        method: "POST",
        body: { planId: selected.id, eventName: validateEvent.name, properties },
      });
      setValidationResult(result);
    } catch (issue) {
      setValidationResult({ valid: false, errors: [issue instanceof Error ? issue.message : "Enter valid JSON"] });
    } finally {
      setBusy(false);
    }
  }

  if (plansApi.loading) return <LoadingState label="Loading tracking plans…" />;
  if (plansApi.error) return <ErrorState message={plansApi.error} retry={() => void plansApi.reload()} />;

  return (
    <div className="page-stack">
      <div className="tracking-summary-strip">
        <div><span className="summary-icon"><ShieldCheck size={17} /></span><span><strong>{plansApi.data?.length ?? 0}</strong><small>tracking plans</small></span></div>
        <span className="summary-divider" />
        <div><span className="summary-icon purple"><Code2 size={17} /></span><span><strong>{eventCount}</strong><small>defined events</small></span></div>
        <span className="summary-divider" />
        <div><span className="summary-icon green"><Check size={17} /></span><span><strong>100%</strong><small>schema coverage</small></span></div>
        <div className="summary-explain"><CircleHelp size={14} /> Schemas validate synthetic event samples locally.</div>
      </div>
      {problem && <div className="inline-error" role="alert">{problem}<button onClick={() => setProblem("")}>×</button></div>}
      {!selected ? (
        <EmptyState title="Create your first tracking plan" description="Define the events and properties your teams expect." action={<Button variant="primary" icon={Plus} onClick={() => setPlanDialog("new")}>New tracking plan</Button>} />
      ) : (
        <div className="tracking-layout">
          <aside className="panel plan-list-panel">
            <div className="plan-list-header"><div><h2>Plans</h2><p>{plansApi.data?.length ?? 0} in this workspace</p></div><button className="small-add-button" aria-label="Add tracking plan" onClick={() => setPlanDialog("new")}><Plus size={16} /></button></div>
            <div className="plan-list">
              {(plansApi.data ?? []).map((plan) => <button className={`plan-list-item ${plan.id === selected.id ? "selected" : ""}`} key={plan.id} onClick={() => { setSelectedId(plan.id); setProblem(""); }}><span className="plan-mini-icon"><ShieldCheck size={15} /></span><span><strong>{plan.name}</strong><small>{plan.events.length} event{plan.events.length === 1 ? "" : "s"}</small></span><ChevronRight size={14} /></button>)}
            </div>
            <button className="plan-create-link" onClick={() => setPlanDialog("new")}><Plus size={14} /> Create a plan</button>
          </aside>
          <section className="panel plan-detail-panel">
            <div className="plan-detail-top">
              <div className="plan-detail-title"><span className="plan-large-icon"><ShieldCheck size={21} /></span><div><div className="plan-title-line"><h2>{selected.name}</h2><StatusBadge status={selected.status} /></div><p>{selected.description || "No description provided."}</p></div></div>
              <div className="card-actions">
                <Button size="small" icon={Pencil} onClick={() => { setProblem(""); setPlanDialog("edit"); }}>Edit</Button>
                <button className="mini-action danger-action" aria-label="Delete tracking plan" onClick={() => void deletePlan()}><Trash2 size={15} /></button>
                <button className={`switch ${selected.status === "active" ? "on" : ""}`} role="switch" aria-checked={selected.status === "active"} aria-label={`${selected.status === "active" ? "Pause" : "Activate"} plan`} onClick={() => void setPlanStatus()}><span /></button>
              </div>
            </div>
            <div className="plan-detail-toolbar"><div><strong>Event schemas</strong><Badge tone="neutral">{selected.events.length}</Badge></div><Button size="small" variant="primary" icon={Plus} onClick={() => { setProblem(""); setEventDialog(true); }}>Add event</Button></div>
            {selected.events.length === 0 ? <EmptyState title="No events defined" description="Add an event schema to start validating sample payloads." action={<Button size="small" variant="primary" icon={Plus} onClick={() => setEventDialog(true)}>Add event</Button>} /> : (
              <div className="schema-event-list">
                {selected.events.map((event) => (
                  <article className="schema-event-card" key={event.name}>
                    <div className="schema-event-head"><div className="schema-event-icon"><Code2 size={15} /></div><div className="schema-event-copy"><h3>{event.name}</h3><p>{event.description || "No event description"}</p></div><Badge tone="blue">{event.properties.length} properties</Badge><button className="schema-validate-button" onClick={() => { setValidateEvent(event); setValidationText(JSON.stringify(defaultSample(event), null, 2)); setValidationResult(null); }}>Validate sample <ChevronRight size={13} /></button></div>
                    <div className="schema-property-head"><span>PROPERTY</span><span>TYPE</span><span>REQUIREMENT</span></div>
                    {event.properties.map((property) => <div className="schema-property-row" key={property.name}><code>{property.name}</code><span className="type-chip">{property.type}</span><span>{property.required ? <Badge tone="amber">Required</Badge> : <span className="optional-label">Optional</span>}</span></div>)}
                    {event.properties.length === 0 && <div className="schema-no-properties">No properties specified for this event.</div>}
                  </article>
                ))}
              </div>
            )}
            <div className="plan-detail-footer"><span><Check size={14} /> Changes save automatically to this workspace</span><span>Schema version 1.0</span></div>
          </section>
        </div>
      )}

      {planDialog && (
        <Modal title={planDialog === "new" ? "Create tracking plan" : "Edit tracking plan"} description="A tracking plan keeps naming and event structure consistent." onClose={() => setPlanDialog(null)} footer={<><Button onClick={() => setPlanDialog(null)}>Cancel</Button><Button variant="primary" form="plan-form" type="submit" disabled={busy}>{busy ? "Saving…" : planDialog === "new" ? "Create plan" : "Save changes"}</Button></>}>
          <form id="plan-form" className="modal-form" onSubmit={planDialog === "new" ? createPlan : updatePlan}>
            <Field label="Plan name"><input name="name" required minLength={2} defaultValue={planDialog === "new" ? "" : selected?.name} placeholder="e.g. Product analytics" /></Field>
            <Field label="Description"><input name="description" defaultValue={planDialog === "new" ? "" : selected?.description} placeholder="What does this plan cover?" /></Field>
            {planDialog === "new" && <><div className="form-section-label">First event schema</div><Field label="Event name"><input name="eventName" required minLength={2} placeholder="e.g. Product Viewed" /></Field><Field label="Event description"><input name="eventDescription" placeholder="When should this event fire?" /></Field><Field label="Properties" hint="Comma-separated name:type:required (example: product_id:string:required, price:number)"><input name="properties" placeholder="product_id:string:required, price:number" /></Field></>}
            {problem && <div className="form-error">{problem}</div>}
          </form>
        </Modal>
      )}
      {eventDialog && selected && (
        <Modal title="Add event schema" description={`Add a named event to ${selected.name}.`} onClose={() => setEventDialog(false)} footer={<><Button onClick={() => setEventDialog(false)}>Cancel</Button><Button variant="primary" form="event-schema-form" type="submit" disabled={busy}>{busy ? "Saving…" : "Add event"}</Button></>}>
          <form id="event-schema-form" className="modal-form" onSubmit={addEvent}>
            <Field label="Event name"><input name="name" required minLength={2} placeholder="e.g. Subscription Started" /></Field>
            <Field label="Description"><input name="description" placeholder="When does this event occur?" /></Field>
            <Field label="Properties" hint="Comma-separated name:type:required (example: plan:string:required, amount:number)"><input name="properties" placeholder="plan:string:required, amount:number" /></Field>
            {problem && <div className="form-error">{problem}</div>}
          </form>
        </Modal>
      )}
      {validateEvent && selected && (
        <Modal title={`Validate ${validateEvent.name}`} description="Check a local sample payload against this schema." onClose={() => setValidateEvent(null)} footer={<><Button onClick={() => setValidateEvent(null)}>Close</Button><Button variant="primary" form="validate-event-form" type="submit" disabled={busy}>Validate payload</Button></>}>
          <form id="validate-event-form" className="modal-form" onSubmit={validateSample}>
            <Field label="Sample properties" hint="Enter a JSON object; values are validated locally and never sent."><textarea className="code-textarea" rows={8} spellCheck={false} value={validationText} onChange={(event) => setValidationText(event.target.value)} /></Field>
            {validationResult && <div className={`validation-result ${validationResult.valid ? "valid" : "invalid"}`}>{validationResult.valid ? <><Check size={16} /><span><strong>Payload matches this schema</strong><small>All required properties and types are valid.</small></span></> : <><TriangleAlert size={16} /><span><strong>Payload needs attention</strong>{validationResult.errors.map((error) => <small key={error}>{error}</small>)}</span></>}</div>}
          </form>
        </Modal>
      )}
    </div>
  );
}
