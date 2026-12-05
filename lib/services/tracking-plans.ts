import TrackingPlan from "@/models/TrackingPlan";
import { newId, notFound, serializeDocument } from "./common";
import type { TrackingPlanCreateInput, TrackingPlanUpdateInput } from "@/lib/validation";

export async function listTrackingPlans() {
  const plans = await TrackingPlan.find().sort({ updatedAt: -1 }).lean();
  return plans.map(serializeDocument);
}

export async function createTrackingPlan(input: TrackingPlanCreateInput) {
  const plan = await TrackingPlan.create({ _id: newId("plan"), ...input });
  return serializeDocument(plan.toObject());
}

export async function updateTrackingPlan(id: string, input: TrackingPlanUpdateInput) {
  const plan = await TrackingPlan.findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true }).lean();
  if (!plan) notFound("Tracking plan");
  return serializeDocument(plan);
}

export async function deleteTrackingPlan(id: string) {
  const plan = await TrackingPlan.findByIdAndDelete(id).lean();
  if (!plan) notFound("Tracking plan");
  return { id };
}

export async function validatePlanEvent(planId: string, eventName: string, properties: unknown) {
  const plan = await TrackingPlan.findById(planId).lean();
  if (!plan) notFound("Tracking plan");
  const events = plan.events as unknown as Array<{
    name: string;
    properties: Array<{ name: string; type: "string" | "number" | "boolean" | "object"; required: boolean }>;
  }>;
  const expected = events.find((event) => event.name.toLowerCase() === eventName.toLowerCase());
  if (!expected) {
    return { valid: false, errors: [`${eventName} is not defined in this tracking plan`] };
  }
  if (typeof properties !== "object" || properties === null || Array.isArray(properties)) {
    return { valid: false, errors: ["Event properties must be an object"] };
  }
  const sample = properties as Record<string, unknown>;
  const errors: string[] = [];
  for (const property of expected.properties) {
    const value = sample[property.name];
    if (property.required && (value === undefined || value === null || value === "")) {
      errors.push(`${property.name} is required`);
      continue;
    }
    if (value === undefined || value === null) continue;
    const matches =
      property.type === "object"
        ? typeof value === "object" && !Array.isArray(value)
        : typeof value === property.type;
    if (!matches) errors.push(`${property.name} must be ${property.type}`);
  }
  return { valid: errors.length === 0, errors };
}
