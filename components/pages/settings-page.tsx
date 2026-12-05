"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Check,
  Globe2,
  Info,
  Save,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import { apiRequest, useApi } from "@/components/use-api";
import { Badge, Button, ErrorState, Field, LoadingState } from "@/components/ui";
import type { AppConfig } from "@/lib/ui-types";

export function SettingsPage() {
  const configApi = useApi<AppConfig>("/api/config");
  const [workspaceName, setWorkspaceName] = useState("");
  const [region, setRegion] = useState<"us" | "eu">("us");
  const [retention, setRetention] = useState(30);
  const [sampleRate, setSampleRate] = useState(100);
  const [timezone, setTimezone] = useState("America/Los_Angeles");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    if (!configApi.data) return;
    setWorkspaceName(configApi.data.workspaceName);
    setRegion(configApi.data.region);
    setRetention(configApi.data.eventRetentionDays);
    setSampleRate(configApi.data.sampleRate);
    setTimezone(configApi.data.timezone);
  }, [configApi.data]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setProblem("");
    try {
      await apiRequest<AppConfig>("/api/config", {
        method: "PATCH",
        body: { workspaceName, region, eventRetentionDays: retention, sampleRate, timezone },
      });
      setSaved(true);
      await configApi.reload();
      window.setTimeout(() => setSaved(false), 2500);
    } catch (issue) {
      setProblem(issue instanceof Error ? issue.message : "Could not save workspace settings");
    } finally {
      setSaving(false);
    }
  }

  if (configApi.loading) return <LoadingState label="Loading workspace settings…" />;
  if (configApi.error) return <ErrorState message={configApi.error} retry={() => void configApi.reload()} />;

  return (
    <div className="page-stack settings-page">
      <form onSubmit={save}>
        <section className="panel settings-section">
          <div className="settings-section-head"><span className="settings-section-icon"><Settings2 size={18} /></span><div><h2>General</h2><p>Workspace identity and defaults</p></div></div>
          <div className="settings-fields">
            <Field label="Workspace name" hint="Visible to workspace members."><input value={workspaceName} maxLength={60} minLength={2} required onChange={(event) => setWorkspaceName(event.target.value)} /></Field>
            <Field label="Data region" hint="Demo setting only; data remains on your local MongoDB."><select value={region} onChange={(event) => setRegion(event.target.value as "us" | "eu")}><option value="us">United States (US)</option><option value="eu">Europe (EU)</option></select></Field>
            <Field label="Workspace timezone"><select value={timezone} onChange={(event) => setTimezone(event.target.value)}><option value="America/Los_Angeles">Pacific Time (Los Angeles)</option><option value="America/New_York">Eastern Time (New York)</option><option value="Europe/London">London</option><option value="UTC">UTC</option></select></Field>
          </div>
        </section>

        <section className="panel settings-section">
          <div className="settings-section-head"><span className="settings-section-icon blue"><ShieldCheck size={18} /></span><div><h2>Data controls</h2><p>Local workspace retention and event volume defaults</p></div></div>
          <div className="settings-fields settings-fields-wide">
            <Field label="Event retention" hint="Applies to workspace configuration; sample event fixtures are static."><select value={retention} onChange={(event) => setRetention(Number(event.target.value))}><option value={7}>7 days</option><option value={30}>30 days</option><option value={60}>60 days</option><option value={90}>90 days</option><option value={180}>180 days</option><option value={365}>365 days</option></select></Field>
            <div className="field sampling-field"><span>Event sample rate</span><div className="sampling-value">{sampleRate}<small>%</small><Badge tone="green">Within plan</Badge></div><input aria-label="Event sample rate" type="range" min="1" max="100" step="1" value={sampleRate} onChange={(event) => setSampleRate(Number(event.target.value))} /><small>Sampling is represented as configuration only; fixtures are not transmitted.</small></div>
          </div>
          <div className="privacy-callout"><Info size={15} /><span><strong>Privacy by design</strong> — sample events are synthetic and stored in code. No personal data, auth tokens, or third-party calls are used.</span></div>
        </section>

        <section className="settings-footer">
          <span>{saved ? <span className="saved-state"><Check size={14} /> Settings saved to MongoDB</span> : <span className="muted-copy">Settings are persisted in the local segment_ref database.</span>}</span>
          <div>{problem && <span className="form-error">{problem}</span>}<Button variant="primary" icon={saved ? Check : Save} type="submit" disabled={saving}>{saving ? "Saving…" : saved ? "Saved" : "Save changes"}</Button></div>
        </section>
      </form>

      <div className="settings-disclaimer"><Globe2 size={15} /> Region and retention options are local reference settings. No cloud workspace is connected.</div>
    </div>
  );
}
