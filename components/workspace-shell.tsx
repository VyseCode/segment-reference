"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  BookOpen,
  Braces,
  ChevronDown,
  CircleHelp,
  Command,
  Database,
  GitBranch,
  Home,
  Layers3,
  Search,
  Settings,
  ShieldCheck,
  Waypoints,
  X,
} from "lucide-react";
import { BrandIcon } from "@/components/ui";

const navigation = [
  {
    label: "WORKSPACE",
    items: [{ label: "Overview", href: "/", icon: Home }],
  },
  {
    label: "CONNECTIONS",
    items: [
      { label: "Sources", href: "/sources", icon: Layers3 },
      { label: "Destinations", href: "/destinations", icon: Database },
      { label: "Connections", href: "/connections", icon: Waypoints },
    ],
  },
  {
    label: "DATA MANAGEMENT",
    items: [
      { label: "Event debugger", href: "/events", icon: Activity },
      { label: "Tracking plans", href: "/tracking-plans", icon: ShieldCheck },
      { label: "Routing & transforms", href: "/routing", icon: GitBranch },
    ],
  },
];

const sectionTitles: Record<string, { title: string; subtitle: string }> = {
  overview: { title: "Overview", subtitle: "Your customer data, all connected." },
  sources: { title: "Sources", subtitle: "Collect data from every customer touchpoint." },
  destinations: { title: "Destinations", subtitle: "Send trusted data to the tools your teams use." },
  connections: { title: "Connections", subtitle: "Monitor the health of your data pipeline." },
  events: { title: "Event debugger", subtitle: "Inspect incoming events from your sources in real time." },
  "tracking-plans": { title: "Tracking plans", subtitle: "Keep event names and properties consistent." },
  routing: { title: "Routing & transforms", subtitle: "Control which events reach each destination." },
  settings: { title: "Workspace settings", subtitle: "Manage workspace defaults and data controls." },
};

export function getSectionTitle(section: string) {
  return sectionTitles[section] ?? sectionTitles.overview;
}

export function WorkspaceShell({
  section,
  children,
}: {
  section: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const page = getSectionTitle(section);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = query.trim();
    router.push(text ? `/events?q=${encodeURIComponent(text)}` : "/events");
    setQuery("");
  }

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <Link className="brand-lockup" href="/" aria-label="Segment workspace home">
          <span className="brand-mark"><BrandIcon size={25} /></span>
          <span className="brand-name">segment</span>
          <span className="brand-edition">workspace</span>
        </Link>

        <button className={`workspace-switch ${workspaceOpen ? "is-open" : ""}`} onClick={() => setWorkspaceOpen(!workspaceOpen)}>
          <span className="workspace-avatar">A</span>
          <span className="workspace-switch-copy">
            <strong>Acme, Inc.</strong>
            <small>Free workspace</small>
          </span>
          <ChevronDown size={15} />
        </button>
        {workspaceOpen && (
          <div className="workspace-popover">
            <strong>Acme, Inc.</strong>
            <span>Current workspace</span>
            <button onClick={() => { setWorkspaceOpen(false); setNotice("Only one demo workspace is available."); }}>Manage workspace <ArrowUpRight size={13} /></button>
          </div>
        )}

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navigation.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-group-title">{group.label}</div>
              {group.items.map(({ label, href, icon: Icon }) => {
                const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
                return (
                  <Link className={`nav-link ${active ? "active" : ""}`} href={href} key={href}>
                    <Icon size={17} strokeWidth={active ? 2.2 : 1.8} />
                    <span>{label}</span>
                    {label === "Event debugger" && <span className="nav-live-dot" />}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-spacer" />
        <div className="sidebar-bottom">
          <div className="plan-meter">
            <div className="plan-meter-head"><span>Monthly events</span><span>38%</span></div>
            <div className="meter-track"><span style={{ width: "38%" }} /></div>
            <div className="plan-meter-foot">382k <span>of 1M</span></div>
          </div>
          <Link className={`nav-link ${pathname === "/settings" ? "active" : ""}`} href="/settings">
            <Settings size={17} strokeWidth={1.8} />
            <span>Settings</span>
          </Link>
          <button className="sidebar-help" onClick={() => setHelpOpen(!helpOpen)}>
            <CircleHelp size={17} strokeWidth={1.8} />
            <span>Help & resources</span>
            <ArrowUpRight size={13} />
          </button>
          {helpOpen && (
            <div className="help-popover">
              <strong>Need a hand?</strong>
              <p>Browse the demo guides for sources, tracking plans, and routing.</p>
              <button onClick={() => setNotice("Help center is represented locally in this demo.")}><BookOpen size={14} /> Open getting started</button>
            </div>
          )}
          <div className="sidebar-user">
            <span className="user-avatar">JD</span>
            <span><strong>Jamie Davis</strong><small>Workspace admin</small></span>
            <button aria-label="Open account menu" onClick={() => setNotice("Demo workspace · no account is connected.")}>···</button>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb"><span>Acme, Inc.</span><span className="breadcrumb-slash">/</span><strong>{page.title}</strong></div>
          <form className="global-search" role="search" onSubmit={search}>
            <Search size={16} />
            <input aria-label="Search events and data" placeholder="Search events, sources..." value={query} onChange={(event) => setQuery(event.target.value)} />
            <kbd><Command size={11} /> K</kbd>
          </form>
          <div className="topbar-actions">
            <button className="topbar-icon" aria-label="Help" onClick={() => setHelpOpen(!helpOpen)}><CircleHelp size={17} /></button>
            <button className="topbar-icon notification-button" aria-label="Notifications" onClick={() => setNotice("All caught up — no new workspace notifications.")}><Bell size={17} /><i /></button>
            <span className="topbar-divider" />
            <button className="topbar-avatar" aria-label="Open account menu" onClick={() => setNotice("Signed in as Jamie Davis · demo only.")}>JD</button>
          </div>
        </header>
        <main className="main-content">
          {notice && <div className="toast"><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice("")}><X size={14} /></button></div>}
          <div className="content-title-row">
            <div>
              <div className="breadcrumb-mobile">Acme, Inc. <span>/</span> {page.title}</div>
              <h1 className="mobile-page-title">{page.title}</h1>
              <p className="mobile-page-subtitle">{page.subtitle}</p>
            </div>
            <div className="environment-pill"><span /> DEMO WORKSPACE</div>
          </div>
          {children}
          <footer className="page-footer">
            <span>Segment-inspired reference · Local demo data</span>
            <span><Braces size={13} /> Events never leave this workspace</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
