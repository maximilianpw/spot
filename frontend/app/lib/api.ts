import { data } from "react-router";
import type { z } from "zod";

export async function fetchApi<Schema extends z.ZodType>(
  path: `/api${string}`,
  schema: Schema,
  signal: AbortSignal,
): Promise<z.output<Schema>> {
  const response = await fetch(path, { signal });

  if (!response.ok) {
    throw data("L’API a répondu par une erreur.", { status: response.status });
  }

  return schema.parse(await response.json());
}
