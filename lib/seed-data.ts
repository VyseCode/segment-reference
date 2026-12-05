export const seedSources = [
  { _id: "src_web", name: "Website", category: "web", status: "active", icon: "globe", color: "#11a88c", eventsToday: 18_420, lastSeen: "Just now" },
  { _id: "src_ios", name: "iOS App", category: "mobile", status: "active", icon: "smartphone", color: "#5468e7", eventsToday: 8_940, lastSeen: "2 sec ago" },
  { _id: "src_android", name: "Android App", category: "mobile", status: "active", icon: "smartphone", color: "#4b9d65", eventsToday: 6_310, lastSeen: "5 sec ago" },
  { _id: "src_server", name: "Node.js", category: "server", status: "active", icon: "braces", color: "#835bd8", eventsToday: 4_570, lastSeen: "1 sec ago" },
  { _id: "src_warehouse", name: "Snowflake", category: "warehouse", status: "paused", icon: "database", color: "#35a4d5", eventsToday: 0, lastSeen: "Paused" },
];

export const seedDestinations = [
  { _id: "dst_ga4", name: "Google Analytics 4", category: "analytics", status: "active", icon: "bar-chart-3", color: "#e5a528", eventsToday: 12_450, deliveryRate: 99.98, sourceIds: ["src_web", "src_ios", "src_android"] },
  { _id: "dst_amplitude", name: "Amplitude", category: "analytics", status: "active", icon: "chart-no-axes-combined", color: "#4569e8", eventsToday: 13_920, deliveryRate: 99.96, sourceIds: ["src_web", "src_ios", "src_android"] },
  { _id: "dst_bigquery", name: "BigQuery", category: "warehouse", status: "active", icon: "database", color: "#4789ef", eventsToday: 38_240, deliveryRate: 100, sourceIds: ["src_web", "src_ios", "src_android", "src_server"] },
  { _id: "dst_braze", name: "Braze", category: "engagement", status: "active", icon: "send", color: "#dd6e53", eventsToday: 6_840, deliveryRate: 99.81, sourceIds: ["src_web", "src_server"] },
  { _id: "dst_meta", name: "Meta Conversions API", category: "marketing", status: "paused", icon: "megaphone", color: "#3975d5", eventsToday: 0, deliveryRate: 99.74, sourceIds: ["src_web"] },
];

export const seedPlans = [
  {
    _id: "plan_commerce",
    name: "Commerce events",
    description: "Core product discovery and purchase funnel events.",
    status: "active",
    events: [
      { name: "Product Viewed", description: "A customer views a product detail page.", properties: [{ name: "product_id", type: "string", required: true }, { name: "price", type: "number", required: true }, { name: "category", type: "string", required: false }] },
      { name: "Checkout Started", description: "A customer begins checkout.", properties: [{ name: "cart_value", type: "number", required: true }, { name: "currency", type: "string", required: true }, { name: "item_count", type: "number", required: false }] },
      { name: "Order Completed", description: "An order is successfully placed.", properties: [{ name: "order_id", type: "string", required: true }, { name: "total", type: "number", required: true }, { name: "currency", type: "string", required: true }] },
    ],
  },
  {
    _id: "plan_lifecycle",
    name: "Lifecycle",
    description: "Signup, subscription, and engagement signals.",
    status: "active",
    events: [
      { name: "Signed Up", description: "A new account is created.", properties: [{ name: "plan", type: "string", required: true }, { name: "method", type: "string", required: true }, { name: "trial", type: "boolean", required: false }] },
      { name: "Subscription Started", description: "A paid subscription begins.", properties: [{ name: "plan", type: "string", required: true }, { name: "amount", type: "number", required: true }, { name: "billing_period", type: "string", required: true }] },
    ],
  },
];

export const seedRules = [
  { _id: "rule_commerce", name: "Commerce → analytics", enabled: true, sourceId: "src_web", event: "Order Completed", filter: { property: "total", operator: "greater_than", value: "0" }, destinationIds: ["dst_ga4", "dst_amplitude", "dst_bigquery"], mappings: [{ from: "userId", to: "user_id" }], eventsRouted: 18_204 },
  { _id: "rule_product", name: "Product discovery", enabled: true, sourceId: "src_ios", event: "Product Viewed", filter: { property: "product_id", operator: "exists", value: "" }, destinationIds: ["dst_amplitude", "dst_bigquery"], mappings: [], eventsRouted: 12_470 },
  { _id: "rule_lifecycle", name: "Lifecycle → Braze", enabled: true, sourceId: "src_server", event: "Signed Up", filter: { property: "plan", operator: "exists", value: "" }, destinationIds: ["dst_braze", "dst_bigquery"], mappings: [], eventsRouted: 6_166 },
  { _id: "rule_meta", name: "Purchase conversion", enabled: false, sourceId: "src_web", event: "Order Completed", filter: { property: "total", operator: "greater_than", value: "50" }, destinationIds: ["dst_meta"], mappings: [], eventsRouted: 0 },
];

export const seedConfig = {
  _id: "workspace",
  workspaceName: "Acme, Inc.",
  region: "us",
  eventRetentionDays: 30,
  sampleRate: 100,
  timezone: "America/Los_Angeles",
};
