import { connectToDatabase } from "@/lib/db";
import { withApiResponse } from "@/lib/http";
import { getOverview } from "@/lib/services/overview";

export async function GET() {
  return withApiResponse(async () => {
    await connectToDatabase();
    return getOverview();
  });
}
