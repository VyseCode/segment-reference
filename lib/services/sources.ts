import Source from "@/models/Source";
import RoutingRule from "@/models/RoutingRule";
import { newId, notFound, serializeDocument } from "./common";
import type { SourceCreateInput, SourceUpdateInput } from "@/lib/validation";

export async function listSources() {
  const sources = await Source.find().sort({ createdAt: 1 }).lean();
  return sources.map(serializeDocument);
}

export async function createSource(input: SourceCreateInput) {
  const source = await Source.create({
    _id: newId("src"),
    ...input,
    status: "active",
    eventsToday: 0,
    lastSeen: "Waiting for events",
  });
  return serializeDocument(source.toObject());
}

export async function updateSource(id: string, input: SourceUpdateInput) {
  const source = await Source.findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true }).lean();
  if (!source) notFound("Source");
  return serializeDocument(source);
}

export async function deleteSource(id: string) {
  const source = await Source.findByIdAndDelete(id).lean();
  if (!source) notFound("Source");
  await RoutingRule.deleteMany({ sourceId: id });
  return { id };
}
