import { connectToDatabase } from "@/lib/db";
import { readJson, withApiResponse } from "@/lib/http";
import { getConfig, updateConfig } from "@/lib/services/config";
import { configUpdateSchema } from "@/lib/validation";

export async function GET() {
  return withApiResponse(async () => {
    await connectToDatabase();
    return getConfig();
  });
}

export async function PATCH(request: Request) {
  return withApiResponse(async () => {
    await connectToDatabase();
    return updateConfig(await readJson(request, configUpdateSchema));
  });
}
