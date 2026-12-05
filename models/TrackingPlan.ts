import { model, models, Schema } from "mongoose";

const propertySchema = new Schema(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ["string", "number", "boolean", "object"], required: true },
    required: { type: Boolean, default: false },
  },
  { _id: false },
);

const eventSchema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    properties: { type: [propertySchema], default: [] },
  },
  { _id: false },
);

const trackingPlanSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 70 },
    description: { type: String, default: "", maxlength: 240 },
    status: { type: String, enum: ["active", "draft"], default: "draft" },
    events: { type: [eventSchema], default: [] },
  },
  { timestamps: true, versionKey: false },
);

export default models.TrackingPlan || model("TrackingPlan", trackingPlanSchema);
