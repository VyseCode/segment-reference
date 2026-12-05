import { z } from "zod";

const shortName = z.string().trim().min(2, "Use at least 2 characters").max(70);
const sourceCategory = z.enum(["web", "mobile", "server", "warehouse"]);
const destinationCategory = z.enum(["analytics", "warehouse", "marketing", "engagement"]);
const propertySchema = z.object({
  name: z.string().trim().min(1).max(64),
  type: z.enum(["string", "number", "boolean", "object"]),
  required: z.boolean().default(false),
});
const planEventSchema = z.object({
  name: z.string().trim().min(2).max(70),
  description: z.string().trim().max(180).default(""),
  properties: z.array(propertySchema).max(40).default([]),
});

export const sourceCreateSchema = z.object({
  name: shortName,
  category: sourceCategory,
});
export const sourceUpdateSchema = z.object({
  name: shortName.optional(),
  status: z.enum(["active", "paused"]).optional(),
  category: sourceCategory.optional(),
});
export const destinationCreateSchema = z.object({
  name: shortName,
  category: destinationCategory,
  sourceIds: z.array(z.string().min(1)).max(30).default([]),
});
export const destinationUpdateSchema = z.object({
  name: shortName.optional(),
  status: z.enum(["active", "paused"]).optional(),
  category: destinationCategory.optional(),
  sourceIds: z.array(z.string().min(1)).max(30).optional(),
});
export const trackingPlanCreateSchema = z.object({
  name: shortName,
  description: z.string().trim().max(240).default(""),
  status: z.enum(["active", "draft"]).default("draft"),
  events: z.array(planEventSchema).max(50).default([]),
}).superRefine((plan, context) => {
  const names = plan.events.map((event) => event.name.toLowerCase());
  if (new Set(names).size !== names.length) {
    context.addIssue({ code: "custom", path: ["events"], message: "Event names must be unique" });
  }
  plan.events.forEach((event, eventIndex) => {
    const properties = event.properties.map((property) => property.name.toLowerCase());
    if (new Set(properties).size !== properties.length) {
      context.addIssue({
        code: "custom",
        path: ["events", eventIndex, "properties"],
        message: `Properties in ${event.name} must be unique`,
      });
    }
  });
});
export const trackingPlanUpdateSchema = z.object({
  name: shortName.optional(),
  description: z.string().trim().max(240).optional(),
  status: z.enum(["active", "draft"]).optional(),
  events: z.array(planEventSchema).max(50).optional(),
}).superRefine((plan, context) => {
  if (!plan.events) return;
  const names = plan.events.map((event) => event.name.toLowerCase());
  if (new Set(names).size !== names.length) {
    context.addIssue({ code: "custom", path: ["events"], message: "Event names must be unique" });
  }
  plan.events.forEach((event, eventIndex) => {
    const properties = event.properties.map((property) => property.name.toLowerCase());
    if (new Set(properties).size !== properties.length) {
      context.addIssue({
        code: "custom",
        path: ["events", eventIndex, "properties"],
        message: `Properties in ${event.name} must be unique`,
      });
    }
  });
});

const filterSchema = z.object({
  property: z.string().trim().max(64).default(""),
  operator: z.enum(["equals", "contains", "greater_than", "exists"]).default("exists"),
  value: z.string().trim().max(120).default(""),
});
const mappingSchema = z.object({
  from: z.string().trim().min(1).max(64),
  to: z.string().trim().min(1).max(64),
});
export const routingRuleCreateSchema = z.object({
  name: shortName,
  enabled: z.boolean().default(true),
  sourceId: z.string().min(1),
  event: z.string().trim().min(2).max(70),
  filter: filterSchema.default({ property: "", operator: "exists", value: "" }),
  destinationIds: z.array(z.string().min(1)).max(30).min(1, "Select a destination"),
  mappings: z.array(mappingSchema).max(30).default([]),
});
export const routingRuleUpdateSchema = z.object({
  name: shortName.optional(),
  enabled: z.boolean().optional(),
  sourceId: z.string().min(1).optional(),
  event: z.string().trim().min(2).max(70).optional(),
  filter: filterSchema.optional(),
  destinationIds: z.array(z.string().min(1)).max(30).min(1, "Select a destination").optional(),
  mappings: z.array(mappingSchema).max(30).optional(),
});
export const configUpdateSchema = z.object({
  workspaceName: z.string().trim().min(2).max(60).optional(),
  region: z.enum(["us", "eu"]).optional(),
  eventRetentionDays: z.number().int().min(1).max(365).optional(),
  sampleRate: z.number().int().min(1).max(100).optional(),
  timezone: z.string().trim().min(3).max(50).optional(),
});

export type SourceCreateInput = z.infer<typeof sourceCreateSchema>;
export type SourceUpdateInput = z.infer<typeof sourceUpdateSchema>;
export type DestinationCreateInput = z.infer<typeof destinationCreateSchema>;
export type DestinationUpdateInput = z.infer<typeof destinationUpdateSchema>;
export type TrackingPlanCreateInput = z.infer<typeof trackingPlanCreateSchema>;
export type TrackingPlanUpdateInput = z.infer<typeof trackingPlanUpdateSchema>;
export type RoutingRuleCreateInput = z.infer<typeof routingRuleCreateSchema>;
export type RoutingRuleUpdateInput = z.infer<typeof routingRuleUpdateSchema>;
export type ConfigUpdateInput = z.infer<typeof configUpdateSchema>;
