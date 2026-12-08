import dotenv from "dotenv";
import type { StringValue } from "ms";
import { z } from "zod";
import { logger } from "../logger/logger";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),

  NODE_ENV: z.enum([
    "development",
    "production",
    "test",
  ]).default("development"),

  MONGODB_URI: z.string().min(1),

  JWT_SECRET: z.string().min(10),

  JWT_EXPIRES_IN: z
    .string()
    .regex(
      /^\d+(?:\s)?(?:milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)$/i,
      "JWT_EXPIRES_IN must be a valid JSON Web Token duration"
    )
    .transform((value): StringValue => value as StringValue)
    .default("7d"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  logger.error("\n❌ Invalid environment variables\n");

  logger.error(parsed.error.format());

  process.exit(1);
}

export const env = parsed.data;
