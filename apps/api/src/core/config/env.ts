import dotenv from "dotenv";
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

  JWT_EXPIRES_IN: z.string().default("7d"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  logger.error("\n❌ Invalid environment variables\n");

  logger.error(parsed.error.format());

  process.exit(1);
}

export const env = parsed.data;