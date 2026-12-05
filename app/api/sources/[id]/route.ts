import { connectToDatabase } from "@/lib/db";
import { readJson, withApiResponse } from "@/lib/http";
import { deleteSource, updateSource } from "@/lib/services/sources";
import { sourceUpdateSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  return withApiResponse(async () => {
    await connectToDatabase();
    const { id } = await context.params;
    return updateSource(id, await readJson(request, sourceUpdateSchema));
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  return withApiResponse(async () => {
    await connectToDatabase();
    return deleteSource((await context.params).id);
  });
}
