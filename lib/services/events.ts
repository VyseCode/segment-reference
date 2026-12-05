import { sampleEvents } from "@/lib/fixtures";

export function listSampleEvents(filters: { q?: string; sourceId?: string; event?: string }) {
  const query = filters.q?.trim().toLowerCase();
  return sampleEvents.filter((sample) => {
    if (filters.sourceId && filters.sourceId !== "all" && sample.sourceId !== filters.sourceId) return false;
    if (filters.event && filters.event !== "all" && sample.event !== filters.event) return false;
    if (!query) return true;
    return [
      sample.event,
      sample.sourceName,
      sample.userId,
      ...Object.entries(sample.properties).flatMap(([key, value]) => [key, String(value)]),
    ].some((value) => value.toLowerCase().includes(query));
  });
}
