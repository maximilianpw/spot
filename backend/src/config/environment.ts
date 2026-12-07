import { z } from "zod";

export const environmentSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65_535).default(3001),
  HOST: z.string().min(1).default("0.0.0.0"),
});

export type Environment = z.infer<typeof environmentSchema>;
