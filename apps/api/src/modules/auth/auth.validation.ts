import { z } from "zod";

export const registerSchema = z.object({
  body: z.object({
    fullName: z
      .string()
      .trim()
      .min(3, "Full name must be at least 3 characters"),

    email: z
      .email("Invalid email address")
      .transform((email) => email.toLowerCase()),

    phone: z
      .string()
      .min(10, "Phone number must be at least 10 digits")
      .max(15, "Phone number is too long"),

    password: z
      .string()
      .min(6, "Password must contain at least 6 characters"),

    role: z
      .enum(["citizen", "responder", "admin"])
      .optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .email("Invalid email address")
      .transform((email) => email.toLowerCase()),

    password: z
      .string()
      .min(6, "Password must contain at least 6 characters"),
  }),
});