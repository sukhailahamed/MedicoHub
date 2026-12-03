import mongoose from "mongoose";
import { resolveMongoUri } from "../utils/resolveMongoUri.js";

let connectPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const raw = process.env.MONGODB_URI;
  const uri = resolveMongoUri(raw);
  if (!uri) {
    const msg = "Set MONGODB_URI in environment (see backend/.env.example)";
    console.error("❌", msg);
    if (!process.env.VERCEL) process.exit(1);
    throw new Error(msg);
  }

  if (!connectPromise) {
    connectPromise = mongoose
      .connect(uri)
      .then((conn) => {
        console.log("✅ Database Connected Successfully");
        return conn;
      })
      .catch((error) => {
        connectPromise = null;
        console.error("❌ Database Connection Error:", error.message);
        console.error(
          "   Tip: run MongoDB locally with Docker — docker compose up -d (from project root)"
        );
        if (!process.env.VERCEL) process.exit(1);
        throw error;
      });
  }

  return connectPromise;
};

export default connectDB;
