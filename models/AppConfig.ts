import { model, models, Schema } from "mongoose";

const appConfigSchema = new Schema(
  {
    _id: { type: String, default: "workspace" },
    workspaceName: { type: String, default: "Acme, Inc." },
    region: { type: String, enum: ["us", "eu"], default: "us" },
    eventRetentionDays: { type: Number, min: 1, max: 365, default: 30 },
    sampleRate: { type: Number, min: 1, max: 100, default: 100 },
    timezone: { type: String, default: "America/Los_Angeles" },
  },
  { timestamps: true, versionKey: false },
);

export default models.AppConfig || model("AppConfig", appConfigSchema);
