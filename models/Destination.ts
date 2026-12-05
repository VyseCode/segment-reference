import { model, models, Schema } from "mongoose";

const destinationSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    category: { type: String, enum: ["analytics", "warehouse", "marketing", "engagement"], required: true },
    status: { type: String, enum: ["active", "paused"], default: "active" },
    icon: { type: String, default: "database" },
    color: { type: String, default: "#6d70d8" },
    eventsToday: { type: Number, default: 0, min: 0 },
    deliveryRate: { type: Number, default: 99.9, min: 0, max: 100 },
    sourceIds: { type: [String], default: [] },
  },
  { timestamps: true, versionKey: false },
);

export default models.Destination || model("Destination", destinationSchema);
