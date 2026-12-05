import Destination from "@/models/Destination";
import RoutingRule from "@/models/RoutingRule";
import Source from "@/models/Source";
import { newId, notFound, serializeDocument } from "./common";
import type { RoutingRuleCreateInput, RoutingRuleUpdateInput } from "@/lib/validation";

async function assertReferences(sourceId: string, destinationIds: string[]) {
  const [source, destinations] = await Promise.all([
    Source.exists({ _id: sourceId }),
    Destination.find({ _id: { $in: destinationIds } }).select("_id").lean(),
  ]);
  if (!source) throw new Error("Choose an existing source");
  if (destinations.length !== destinationIds.length) throw new Error("Choose existing destinations");
}

export async function listRoutingRules() {
  const rules = await RoutingRule.find().sort({ createdAt: 1 }).lean();
  return rules.map(serializeDocument);
}

export async function createRoutingRule(input: RoutingRuleCreateInput) {
  await assertReferences(input.sourceId, input.destinationIds);
  const rule = await RoutingRule.create({ _id: newId("rule"), ...input, eventsRouted: 0 });
  return serializeDocument(rule.toObject());
}

export async function updateRoutingRule(id: string, input: RoutingRuleUpdateInput) {
  const current = await RoutingRule.findById(id);
  if (!current) notFound("Routing rule");
  const sourceId = input.sourceId ?? current.sourceId;
  const destinationIds = input.destinationIds ?? current.destinationIds;
  await assertReferences(sourceId, destinationIds);
  const rule = await RoutingRule.findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true }).lean();
  if (!rule) notFound("Routing rule");
  return serializeDocument(rule);
}

export async function deleteRoutingRule(id: string) {
  const rule = await RoutingRule.findByIdAndDelete(id).lean();
  if (!rule) notFound("Routing rule");
  return { id };
}
