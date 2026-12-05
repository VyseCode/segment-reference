import { connectToDatabase } from "@/lib/db";
import { readJson, withApiResponse } from "@/lib/http";
import { createRoutingRule, listRoutingRules } from "@/lib/services/routing-rules";
import { routingRuleCreateSchema } from "@/lib/validation";

export async function GET() {
  return withApiResponse(async () => {
    await connectToDatabase();
    return listRoutingRules();
  });
}

export async function POST(request: Request) {
  return withApiResponse(async () => {
    await connectToDatabase();
    return createRoutingRule(await readJson(request, routingRuleCreateSchema));
  });
}
