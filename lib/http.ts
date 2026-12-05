import { NextResponse } from "next/server";
import { ZodError } from "zod";

export async function withApiResponse<T>(run: () => Promise<T>) {
  try {
    return NextResponse.json({ data: await run() });
  } catch (error) {
    const message = error instanceof ZodError
      ? error.issues[0]?.message ?? "Invalid request"
      : error instanceof SyntaxError
        ? "Request body must be valid JSON"
        : error instanceof Error
          ? error.message
          : "Unexpected server error";
    const status = error instanceof ZodError || error instanceof SyntaxError
      ? 400
      : message.toLowerCase().includes("not found")
        ? 404
        : message.startsWith("Choose ")
          ? 400
          : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function readJson<T>(
  request: Request,
  schema: { parse: (value: unknown) => T },
) {
  return schema.parse(await request.json());
}
