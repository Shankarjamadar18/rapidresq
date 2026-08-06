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

export const updateLocationSchema = z.object({
  body: z
    .union([
      z.object({
        latitude: z.number(),
        longitude: z.number(),
      }),
      z.object({
        lat: z.number(),
        lng: z.number(),
      }),
    ])
    .transform((value) => ({
      latitude: value.latitude ?? value.lat,
      longitude: value.longitude ?? value.lng,
    })),
});