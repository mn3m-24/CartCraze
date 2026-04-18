import  mongoose from "mongoose";
import logger from "../utils/logger.js";

const { connect, connection } = mongoose;

export default async function connectToDb(uri: string) {
  connection.on("connected", () => logger.info("✅ MongoDB: Connected"));
  connection.on("error", (err) => logger.error(`❌ MongoDB: Error - ${err}`));
  connection.on("disconnected", () => logger.warn("⚠️ MongoDB: Disconnected"));
  try {
    await connect(uri);
  } catch (err) {
    logger.fatal({ err }, "🔥 MongoDB: Failed to connect on startup");
    process.exit(1);
  }
}

export async function isDBHealthy(): Promise<boolean> {
  try {
    if (mongoose.connection.readyState !== 1) return false;

    const result = await mongoose.connection.db?.admin().ping();
    if (!result) return false;
    return true;
  }
  catch (err: any) {
    logger.error(`DB health check failed: ${err.message}`);
    return false;
  }
}
