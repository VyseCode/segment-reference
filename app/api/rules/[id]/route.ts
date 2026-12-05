import { connectToDatabase } from "@/lib/db";
import { readJson, withApiResponse } from "@/lib/http";
import { deleteRoutingRule, updateRoutingRule } from "@/lib/services/routing-rules";
import { routingRuleUpdateSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  return withApiResponse(async () => {
    await connectToDatabase();
    const { id } = await context.params;
    return updateRoutingRule(id, await readJson(request, routingRuleUpdateSchema));
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  return withApiResponse(async () => {
    await connectToDatabase();
    return deleteRoutingRule((await context.params).id);
  });
}
