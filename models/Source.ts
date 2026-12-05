import { model, models, Schema } from "mongoose";

const sourceSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    category: {
      type: String,
      enum: ["web", "mobile", "server", "warehouse"],
      required: true,
    },
    status: { type: String, enum: ["active", "paused"], default: "active" },
    icon: { type: String, default: "globe" },
    color: { type: String, default: "#25a58f" },
    eventsToday: { type: Number, default: 0, min: 0 },
    lastSeen: { type: String, default: "Just now" },
  },
  { timestamps: true, versionKey: false },
);

export default models.Source || model("Source", sourceSchema);
