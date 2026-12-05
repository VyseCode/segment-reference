export type Source = {
  id: string;
  name: string;
  category: "web" | "mobile" | "server" | "warehouse";
  status: "active" | "paused";
  icon: string;
  color: string;
  eventsToday: number;
  lastSeen: string;
};

export type Destination = {
  id: string;
  name: string;
  category: "analytics" | "warehouse" | "marketing" | "engagement";
  status: "active" | "paused";
  icon: string;
  color: string;
  eventsToday: number;
  deliveryRate: number;
  sourceIds: string[];
};

export type PlanProperty = {
  name: string;
  type: "string" | "number" | "boolean" | "object";
  required: boolean;
};

export type PlanEvent = {
  name: string;
  description: string;
  properties: PlanProperty[];
};

export type TrackingPlan = {
  id: string;
  name: string;
  description: string;
  status: "active" | "draft";
  events: PlanEvent[];
};

export type RoutingRule = {
  id: string;
  name: string;
  enabled: boolean;
  sourceId: string;
  event: string;
  filter: { property: string; operator: "equals" | "contains" | "greater_than" | "exists"; value: string };
  destinationIds: string[];
  mappings: { from: string; to: string }[];
  eventsRouted: number;
};

export type AppConfig = {
  id: string;
  workspaceName: string;
  region: "us" | "eu";
  eventRetentionDays: number;
  sampleRate: number;
  timezone: string;
};

export type EventItem = {
  id: string;
  event: string;
  sourceId: string;
  sourceName: string;
  occurredAt: string;
  userId: string;
  properties: Record<string, string | number | boolean>;
};

export type Overview = {
  eventsToday: number;
  eventsTodayChange: number;
  activeSources: number;
  totalSources: number;
  activeDestinations: number;
  totalDestinations: number;
  trackingPlans: number;
  activeRules: number;
  routedEvents: number;
  deliveryRate: number;
  usageByDay: { day: string; count: number }[];
  connections: { id: string; name: string; status: string; deliveryRate: number; eventsToday: number }[];
};
