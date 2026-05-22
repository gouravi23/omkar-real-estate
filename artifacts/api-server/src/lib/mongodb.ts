import mongoose from "mongoose";
import { logger } from "./logger";

export async function connectMongoDB(): Promise<void> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is required");
  }

  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    throw new Error(
      `MONGODB_URI must start with "mongodb://" or "mongodb+srv://". Got scheme: "${uri.split(":")[0]}"`
    );
  }

  await mongoose.connect(uri);
  logger.info("Connected to MongoDB");
}
