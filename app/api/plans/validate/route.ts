import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { readJson, withApiResponse } from "@/lib/http";
import { validatePlanEvent } from "@/lib/services/tracking-plans";

const validationRequestSchema = z.object({
  planId: z.string().min(1),
  eventName: z.string().min(1),
  properties: z.record(z.string(), z.unknown()),
});

export async function POST(request: Request) {
  return withApiResponse(async () => {
    await connectToDatabase();
    const body = await readJson(request, validationRequestSchema);
    return validatePlanEvent(body.planId, body.eventName, body.properties);
  });
}
