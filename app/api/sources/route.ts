import { connectToDatabase } from "@/lib/db";
import { readJson, withApiResponse } from "@/lib/http";
import { createSource, listSources } from "@/lib/services/sources";
import { sourceCreateSchema } from "@/lib/validation";

export async function GET() {
  return withApiResponse(async () => {
    await connectToDatabase();
    return listSources();
  });
}

export async function POST(request: Request) {
  return withApiResponse(async () => {
    await connectToDatabase();
    return createSource(await readJson(request, sourceCreateSchema));
  });
}
