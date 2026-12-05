import { connectToDatabase } from "@/lib/db";
import {
  seedConfig,
  seedDestinations,
  seedPlans,
  seedRules,
  seedSources,
} from "@/lib/seed-data";
import AppConfig from "@/models/AppConfig";
import Destination from "@/models/Destination";
import RoutingRule from "@/models/RoutingRule";
import Source from "@/models/Source";
import TrackingPlan from "@/models/TrackingPlan";

async function seedCollection(
  collection: { updateOne: (...args: never[]) => Promise<unknown> },
  records: Array<{ _id: string }>,
) {
  for (const record of records) {
    await collection.updateOne(
      { _id: record._id } as never,
      { $setOnInsert: record } as never,
      { upsert: true } as never,
    );
  }
}

async function main() {
  await connectToDatabase();
  await Promise.all([
    seedCollection(Source.collection, seedSources),
    seedCollection(Destination.collection, seedDestinations),
    seedCollection(TrackingPlan.collection, seedPlans),
    seedCollection(RoutingRule.collection, seedRules),
    seedCollection(AppConfig.collection, [seedConfig]),
  ]);
  const [sources, destinations, plans, rules, configs] = await Promise.all([
    Source.countDocuments(),
    Destination.countDocuments(),
    TrackingPlan.countDocuments(),
    RoutingRule.countDocuments(),
    AppConfig.countDocuments(),
  ]);
  console.log(JSON.stringify({ database: "segment_ref", sources, destinations, plans, rules, configs }));
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect();
  });
