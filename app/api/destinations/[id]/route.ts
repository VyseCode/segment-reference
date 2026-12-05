import { connectToDatabase } from "@/lib/db";
import { readJson, withApiResponse } from "@/lib/http";
import { deleteDestination, updateDestination } from "@/lib/services/destinations";
import { destinationUpdateSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  return withApiResponse(async () => {
    await connectToDatabase();
    const { id } = await context.params;
    return updateDestination(id, await readJson(request, destinationUpdateSchema));
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  return withApiResponse(async () => {
    await connectToDatabase();
    return deleteDestination((await context.params).id);
  });
}
