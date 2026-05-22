import mongoose from "mongoose";
import { logger } from "./logger";

export async function connectMongoDB(): Promise<void> {
  let uri = process.env.MONGODB_URI?.trim() ?? "";

  // Handle case where secret was saved as "KEY=value" instead of just the value
  if (uri.includes("=") && !uri.startsWith("mongodb")) {
    uri = uri.substring(uri.indexOf("=") + 1).trim();
  }

  if (!uri) {
    throw new Error("MONGODB_URI environment variable is required");
  }

  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    throw new Error(
      `MONGODB_URI must start with "mongodb://" or "mongodb+srv://". Got: "${uri.slice(0, 30)}..."`
    );
  }

  await mongoose.connect(uri);
  logger.info("Connected to MongoDB");
}
