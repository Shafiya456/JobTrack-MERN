import mongoose from "mongoose";
import { env } from "./env.js";

// Connects to MongoDB once at startup. If it fails, the server exits
// so we never run an API that cannot reach its database.
export async function connectDB() {
  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}
