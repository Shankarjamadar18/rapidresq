import mongoose from "mongoose";
import { env } from "../config/env";
import { logger } from "../logger/logger";

export const connectDatabase = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI);

    logger.info("✅ MongoDB connected successfully");
  } catch (error) {
    logger.error(error, "❌ Failed to connect to MongoDB");

    process.exit(1);
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();

  logger.info("📦 MongoDB disconnected");
};