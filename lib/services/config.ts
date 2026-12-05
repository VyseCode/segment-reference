import AppConfig from "@/models/AppConfig";
import type { ConfigUpdateInput } from "@/lib/validation";

const initialConfig = {
  workspaceName: "Acme, Inc.",
  region: "us" as const,
  eventRetentionDays: 30,
  sampleRate: 100,
  timezone: "America/Los_Angeles",
};

export async function getConfig() {
  const config = await AppConfig.findOneAndUpdate(
    { _id: "workspace" },
    { $setOnInsert: { _id: "workspace", ...initialConfig } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  ).lean();
  return { id: config._id, ...config };
}

export async function updateConfig(input: ConfigUpdateInput) {
  const config = await AppConfig.findOneAndUpdate(
    { _id: "workspace" },
    { $set: input, $setOnInsert: { _id: "workspace", ...initialConfig } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).lean();
  return { id: config._id, ...config };
}
