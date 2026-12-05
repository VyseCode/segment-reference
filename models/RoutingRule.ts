import { model, models, Schema } from "mongoose";

const mappingSchema = new Schema(
  {
    from: { type: String, required: true },
    to: { type: String, required: true },
  },
  { _id: false },
);

const routingRuleSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 70 },
    enabled: { type: Boolean, default: true },
    sourceId: { type: String, required: true },
    event: { type: String, required: true },
    filter: {
      property: { type: String, default: "" },
      operator: { type: String, enum: ["equals", "contains", "greater_than", "exists"], default: "exists" },
      value: { type: String, default: "" },
    },
    destinationIds: { type: [String], default: [] },
    mappings: { type: [mappingSchema], default: [] },
    eventsRouted: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, versionKey: false },
);

export default models.RoutingRule || model("RoutingRule", routingRuleSchema);
