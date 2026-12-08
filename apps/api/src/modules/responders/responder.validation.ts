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
    .transform((value) => {
      if ("latitude" in value) {
        return {
          latitude: value.latitude,
          longitude: value.longitude,
        };
      }

      return {
        latitude: value.lat,
        longitude: value.lng,
      };
    }),
});

export const submitResponderApplicationSchema = z.object({
  body: z.object({
    organization: z.string().trim().min(2).max(120),
    experienceYears: z.number().int().min(0).max(60),
    qualifications: z.string().trim().min(3).max(500),
    serviceArea: z.string().trim().min(2).max(200),
    motivation: z.string().trim().min(20).max(1500),
  }),
});

export const rejectResponderApplicationSchema = z.object({
  body: z.object({
    reason: z.string().trim().min(5).max(500),
  }),
  params: z.object({
    id: z.string().regex(/^[0-9a-f]{24}$/i),
  }),
});

export const responderApplicationIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-f]{24}$/i),
  }),
});

export type ResponderApplicationInput = z.infer<typeof submitResponderApplicationSchema>["body"];
