import { randomUUID } from "node:crypto";

export function newId(prefix: string) {
  return `${prefix}_${randomUUID().replaceAll("-", "").slice(0, 10)}`;
}

export function serializeDocument<T extends { _id: unknown }>(document: T) {
  const { _id, ...rest } = document;
  return { id: String(_id), ...rest };
}

export function notFound(resource: string): never {
  throw new Error(`${resource} not found`);
}
