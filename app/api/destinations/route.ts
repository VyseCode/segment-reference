import { connectToDatabase } from "@/lib/db";
import { readJson, withApiResponse } from "@/lib/http";
import { createDestination, listDestinations } from "@/lib/services/destinations";
import { destinationCreateSchema } from "@/lib/validation";

export async function GET() {
  return withApiResponse(async () => {
    await connectToDatabase();
    return listDestinations();
  });
}

export async function POST(request: Request) {
  return withApiResponse(async () => {
    await connectToDatabase();
    return createDestination(await readJson(request, destinationCreateSchema));
  });
}
