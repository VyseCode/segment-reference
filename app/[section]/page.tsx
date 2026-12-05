import { notFound } from "next/navigation";
import { Workspace } from "@/components/workspace";

const sections = new Set([
  "sources",
  "destinations",
  "connections",
  "events",
  "tracking-plans",
  "routing",
  "settings",
]);

export default async function SectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ q?: string | string[]; sourceId?: string | string[] }>;
}) {
  const [{ section }, query] = await Promise.all([params, searchParams]);
  if (!sections.has(section)) notFound();
  return (
    <Workspace
      section={section}
      initialQuery={Array.isArray(query.q) ? query.q[0] ?? "" : query.q ?? ""}
      initialSource={Array.isArray(query.sourceId) ? query.sourceId[0] ?? "all" : query.sourceId ?? "all"}
    />
  );
}
