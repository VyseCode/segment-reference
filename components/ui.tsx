"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import {
  Activity,
  BarChart3,
  Braces,
  Database,
  Globe2,
  Megaphone,
  Smartphone,
  SquareCode,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  activity: Activity,
  "bar-chart-3": BarChart3,
  braces: Braces,
  database: Database,
  globe: Globe2,
  megaphone: Megaphone,
  smartphone: Smartphone,
  "chart-no-axes-combined": BarChart3,
  send: SquareCode,
};

export function BrandIcon({ size = 22 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M16 5.2 26.4 11v10L16 26.8 5.6 21V11L16 5.2Z" stroke="currentColor" strokeWidth="2.2" />
      <path d="m16 5.2 0 10.7m0 0 10.4-4.9M16 15.9 5.6 11m10.4 4.9v10.9" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="16" cy="15.9" r="2.7" fill="currentColor" />
    </svg>
  );
}

export function ProductIcon({ name, color, size = 18 }: { name: string; color: string; size?: number }) {
  const Icon = iconMap[name] ?? Activity;
  return (
    <span className="product-icon" style={{ color, backgroundColor: `${color}14` }}>
      <Icon aria-hidden="true" size={size} strokeWidth={1.8} />
    </span>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  icon?: LucideIcon;
  size?: "normal" | "small";
};

export function Button({
  variant = "secondary",
  icon: Icon,
  size = "normal",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button className={`button button-${variant} button-${size} ${className}`} {...props}>
      {Icon && <Icon aria-hidden="true" size={15} strokeWidth={2} />}
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "green" | "amber" | "red" | "blue" | "purple";
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function StatusBadge({ status }: { status: "active" | "paused" | "healthy" | "warning" | "draft" }) {
  const tone = status === "active" || status === "healthy" ? "green" : status === "warning" ? "amber" : status === "draft" ? "blue" : "neutral";
  const label = status === "active" ? "Enabled" : status === "paused" ? "Paused" : status === "healthy" ? "Healthy" : status === "warning" ? "Degraded" : "Draft";
  return (
    <span className={`status status-${tone}`}>
      <span className="status-dot" />
      {label}
    </span>
  );
}

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="page-eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = "Loading workspace…" }: { label?: string }) {
  return (
    <div className="state-box" role="status">
      <span className="loading-spinner" />
      {label}
    </div>
  );
}

export function ErrorState({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="state-box state-error" role="alert">
      <span>{message}</span>
      <Button size="small" onClick={retry}>Try again</Button>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-symbol"><Activity size={20} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function Modal({
  title,
  description,
  onClose,
  children,
  footer,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button className="icon-button" aria-label="Close dialog" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </section>
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
