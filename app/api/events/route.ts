import { NextResponse } from "next/server";
import { listSampleEvents } from "@/lib/services/events";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const data = listSampleEvents({
    q: searchParams.get("q") ?? undefined,
    sourceId: searchParams.get("sourceId") ?? undefined,
    event: searchParams.get("event") ?? undefined,
  });
  return NextResponse.json({ data: { data, count: data.length, fixtureOnly: true } });
}
