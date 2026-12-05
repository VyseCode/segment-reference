import { connectToDatabase } from "@/lib/db";
import { readJson, withApiResponse } from "@/lib/http";
import { createTrackingPlan, listTrackingPlans } from "@/lib/services/tracking-plans";
import { trackingPlanCreateSchema } from "@/lib/validation";

export async function GET() {
  return withApiResponse(async () => {
    await connectToDatabase();
    return listTrackingPlans();
  });
}

export async function POST(request: Request) {
  return withApiResponse(async () => {
    await connectToDatabase();
    return createTrackingPlan(await readJson(request, trackingPlanCreateSchema));
  });
}
