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
