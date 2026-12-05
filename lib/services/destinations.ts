import Destination from "@/models/Destination";
import RoutingRule from "@/models/RoutingRule";
import { newId, notFound, serializeDocument } from "./common";
import type { DestinationCreateInput, DestinationUpdateInput } from "@/lib/validation";

const destinationAppearance = {
  analytics: { icon: "bar-chart-3", color: "#4569e8" },
  warehouse: { icon: "database", color: "#4789ef" },
  marketing: { icon: "megaphone", color: "#3975d5" },
  engagement: { icon: "send", color: "#dd6e53" },
} as const;

export async function listDestinations() {
  const destinations = await Destination.find().sort({ createdAt: 1 }).lean();
  return destinations.map(serializeDocument);
}

export async function createDestination(input: DestinationCreateInput) {
  const destination = await Destination.create({
    _id: newId("dst"),
    ...input,
    ...destinationAppearance[input.category],
    status: "active",
    eventsToday: 0,
    deliveryRate: 100,
    sourceIds: [],
  });
  return serializeDocument(destination.toObject());
}

export async function updateDestination(id: string, input: DestinationUpdateInput) {
  const updates = input.category
    ? { ...input, ...destinationAppearance[input.category] }
    : input;
  const destination = await Destination.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  if (!destination) notFound("Destination");
  return serializeDocument(destination);
}

export async function deleteDestination(id: string) {
  const destination = await Destination.findByIdAndDelete(id).lean();
  if (!destination) notFound("Destination");
  const remaining = await Destination.countDocuments();
  if (remaining > 0) {
    await RoutingRule.updateMany({ destinationIds: id }, { $pull: { destinationIds: id } });
  } else {
    await RoutingRule.deleteMany({ destinationIds: id });
  }
  return { id };
}
