export type SampleEvent = {
  id: string;
  event: string;
  sourceId: string;
  sourceName: string;
  occurredAt: string;
  userId: string;
  properties: Record<string, string | number | boolean>;
};

const today = "2026-12-05";

export const sampleEvents: SampleEvent[] = [
  {
    id: "evt_001",
    event: "Order Completed",
    sourceId: "src_web",
    sourceName: "Website",
    occurredAt: `${today}T16:42:18.000Z`,
    userId: "anon_8fd2",
    properties: { order_id: "ord_demo_1042", total: 128.5, currency: "USD", item_count: 3, plan: "standard" },
  },
  {
    id: "evt_002",
    event: "Product Viewed",
    sourceId: "src_ios",
    sourceName: "iOS App",
    occurredAt: `${today}T16:41:52.000Z`,
    userId: "anon_2a91",
    properties: { product_id: "prod_284", category: "outerwear", price: 89, currency: "USD", source: "search" },
  },
  {
    id: "evt_003",
    event: "Signed Up",
    sourceId: "src_web",
    sourceName: "Website",
    occurredAt: `${today}T16:41:14.000Z`,
    userId: "anon_83aa",
    properties: { plan: "starter", method: "google", campaign: "winter_launch", trial: true },
  },
  {
    id: "evt_004",
    event: "Cart Updated",
    sourceId: "src_android",
    sourceName: "Android App",
    occurredAt: `${today}T16:40:48.000Z`,
    userId: "anon_70c4",
    properties: { product_id: "prod_092", quantity: 2, cart_value: 74, currency: "USD" },
  },
  {
    id: "evt_005",
    event: "Page Viewed",
    sourceId: "src_web",
    sourceName: "Website",
    occurredAt: `${today}T16:39:31.000Z`,
    userId: "anon_2a91",
    properties: { path: "/collections/new", referrer: "email", title: "New arrivals" },
  },
  {
    id: "evt_006",
    event: "Subscription Started",
    sourceId: "src_server",
    sourceName: "Node.js",
    occurredAt: `${today}T16:38:05.000Z`,
    userId: "anon_b189",
    properties: { plan: "pro", billing_period: "monthly", amount: 24, currency: "USD" },
  },
  {
    id: "evt_007",
    event: "Checkout Started",
    sourceId: "src_web",
    sourceName: "Website",
    occurredAt: `${today}T16:37:40.000Z`,
    userId: "anon_03fe",
    properties: { cart_value: 212, currency: "USD", item_count: 4, coupon_applied: false },
  },
  {
    id: "evt_008",
    event: "Search Performed",
    sourceId: "src_ios",
    sourceName: "iOS App",
    occurredAt: `${today}T16:36:29.000Z`,
    userId: "anon_42dd",
    properties: { query: "linen shirt", result_count: 14, filters: "size:M,color:blue" },
  },
  {
    id: "evt_009",
    event: "Order Completed",
    sourceId: "src_android",
    sourceName: "Android App",
    occurredAt: `${today}T16:35:12.000Z`,
    userId: "anon_7be1",
    properties: { order_id: "ord_demo_1041", total: 64, currency: "USD", item_count: 1, plan: "standard" },
  },
  {
    id: "evt_010",
    event: "Feature Used",
    sourceId: "src_server",
    sourceName: "Node.js",
    occurredAt: `${today}T16:34:47.000Z`,
    userId: "anon_c012",
    properties: { feature: "saved_items", surface: "account", enabled: true },
  },
  {
    id: "evt_011",
    event: "Page Viewed",
    sourceId: "src_web",
    sourceName: "Website",
    occurredAt: `${today}T16:33:21.000Z`,
    userId: "anon_c331",
    properties: { path: "/products/canvas-tote", referrer: "direct", title: "Canvas tote" },
  },
  {
    id: "evt_012",
    event: "Signed Up",
    sourceId: "src_android",
    sourceName: "Android App",
    occurredAt: `${today}T16:31:56.000Z`,
    userId: "anon_9aa0",
    properties: { plan: "starter", method: "apple", campaign: "winter_launch", trial: true },
  },
];

export const usageByDay = [
  { day: "Nov 29", count: 41200 },
  { day: "Nov 30", count: 43800 },
  { day: "Dec 1", count: 40100 },
  { day: "Dec 2", count: 47200 },
  { day: "Dec 3", count: 45100 },
  { day: "Dec 4", count: 50800 },
  { day: "Dec 5", count: 38240 },
];
