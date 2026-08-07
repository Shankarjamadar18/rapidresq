import { z } from "zod";

export const createEmergencySchema = z.object({
  body: z.object({
    title: z.string().min(3),
    description: z.string().min(10),

    category: z.enum([
      "medical",
      "fire",
      "crime",
      "accident",
      "flood",
      "other",
    ]),

    priority: z.number().min(1).max(5),

    location: z.object({
      type: z.literal("Point"),
      coordinates: z.array(z.number()).length(2),
    }),

    images: z.array(z.string()).optional(),
  }),
});

export const updateEmergencySchema = z.object({
  body: createEmergencySchema.shape.body.partial(),
});

export const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum([
      "pending",
      "accepted",
      "in_progress",
      "completed",
      "cancelled",
    ]),
  }),
});

export const assignResponderSchema = z.object({
  body: z.object({
    responderId: z.string().min(1),
  }),
});