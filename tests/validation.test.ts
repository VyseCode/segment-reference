import assert from "node:assert/strict";
import test from "node:test";
import { listSampleEvents } from "@/lib/services/events";
import {
  configUpdateSchema,
  routingRuleCreateSchema,
  sourceCreateSchema,
  trackingPlanCreateSchema,
  trackingPlanUpdateSchema,
} from "@/lib/validation";

test("source creation trims names and rejects invalid categories", () => {
  const parsed = sourceCreateSchema.parse({ name: "  Mobile SDK  ", category: "mobile" });
  assert.equal(parsed.name, "Mobile SDK");
  assert.equal(sourceCreateSchema.safeParse({ name: "A", category: "unknown" }).success, false);
});

test("tracking plan schemas reject duplicate event names", () => {
  const result = trackingPlanCreateSchema.safeParse({
    name: "Commerce",
    events: [{ name: "Order Completed" }, { name: "order completed" }],
  });
  assert.equal(result.success, false);
  if (!result.success) assert.match(result.error.issues[0].message, /unique/i);
});

test("tracking plan updates reject duplicate properties", () => {
  const result = trackingPlanUpdateSchema.safeParse({
    events: [{
      name: "Order Completed",
      properties: [{ name: "total", type: "number" }, { name: "TOTAL", type: "number" }],
    }],
  });
  assert.equal(result.success, false);
  if (!result.success) assert.match(result.error.issues.at(-1)?.message ?? "", /unique/i);
});

test("routing rules require at least one destination and valid mappings", () => {
  const base = {
    name: "Route purchases",
    sourceId: "src_web",
    event: "Order Completed",
    destinationIds: [],
  };
  assert.equal(routingRuleCreateSchema.safeParse(base).success, false);
  const valid = routingRuleCreateSchema.parse({
    ...base,
    destinationIds: ["dst_bigquery"],
    mappings: [{ from: "userId", to: "user_id" }],
  });
  assert.deepEqual(valid.mappings, [{ from: "userId", to: "user_id" }]);
});

test("workspace settings enforce safe bounds", () => {
  assert.equal(configUpdateSchema.safeParse({ sampleRate: 101 }).success, false);
  assert.equal(configUpdateSchema.safeParse({ eventRetentionDays: 30, region: "eu" }).success, true);
});

test("sample event search covers event names, sources, and properties", () => {
  assert.equal(listSampleEvents({ q: "Order Completed" }).length, 2);
  assert.equal(listSampleEvents({ q: "winter_launch" }).length, 2);
  assert.equal(listSampleEvents({ sourceId: "src_ios" }).length, 2);
  assert.equal(listSampleEvents({ q: "no-such-event" }).length, 0);
});
