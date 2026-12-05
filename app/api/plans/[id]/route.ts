import { connectToDatabase } from "@/lib/db";
import { readJson, withApiResponse } from "@/lib/http";
import { deleteTrackingPlan, updateTrackingPlan } from "@/lib/services/tracking-plans";
import { trackingPlanUpdateSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  return withApiResponse(async () => {
    await connectToDatabase();
    const { id } = await context.params;
    return updateTrackingPlan(id, await readJson(request, trackingPlanUpdateSchema));
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  return withApiResponse(async () => {
    await connectToDatabase();
    return deleteTrackingPlan((await context.params).id);
  });
}
