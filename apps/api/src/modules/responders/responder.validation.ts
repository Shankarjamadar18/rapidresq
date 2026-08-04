import { z } from "zod";

export const updateAvailabilitySchema = z.object({
  body: z.object({
    availability: z.enum([
      "available",
      "busy",
      "offline",
    ]),
  }),
});