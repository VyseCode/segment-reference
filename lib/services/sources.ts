import Source from "@/models/Source";
import Destination from "@/models/Destination";
import RoutingRule from "@/models/RoutingRule";
import { newId, notFound, serializeDocument } from "./common";
import type { SourceCreateInput, SourceUpdateInput } from "@/lib/validation";

const sourceAppearance = {
  web: { icon: "globe", color: "#11a88c" },
  mobile: { icon: "smartphone", color: "#5468e7" },
  server: { icon: "braces", color: "#835bd8" },
  warehouse: { icon: "database", color: "#35a4d5" },
} as const;

export async function listSources() {
  const sources = await Source.find().sort({ createdAt: 1 }).lean();
  return sources.map(serializeDocument);
}

export async function createSource(input: SourceCreateInput) {
  const source = await Source.create({
    _id: newId("src"),
    ...input,
    ...sourceAppearance[input.category],
    status: "active",
    eventsToday: 0,
    lastSeen: "Waiting for events",
  });
  return serializeDocument(source.toObject());
}

export async function updateSource(id: string, input: SourceUpdateInput) {
  const updates = input.category
    ? { ...input, ...sourceAppearance[input.category] }
    : input;
  const source = await Source.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  if (!source) notFound("Source");
  return serializeDocument(source);
}

export async function deleteSource(id: string) {
  const source = await Source.findByIdAndDelete(id).lean();
  if (!source) notFound("Source");
  await Promise.all([
    RoutingRule.deleteMany({ sourceId: id }),
    Destination.updateMany({ sourceIds: id }, { $pull: { sourceIds: id } }),
  ]);
  return { id };
}
