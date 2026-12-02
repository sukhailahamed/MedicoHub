import mongoose from "mongoose";
import { resolveMongoUri } from "../utils/resolveMongoUri.js";

const connectDB = async () => {
  const raw = process.env.MONGODB_URI;
  const uri = resolveMongoUri(raw);
  if (!uri) {
    console.error("❌ Set MONGODB_URI in backend/.env (see .env.example)");
    process.exit(1);
  }
  try {
    await mongoose.connect(uri);
    console.log("✅ Database Connected Successfully");
  } catch (error) {
    console.error("❌ Database Connection Error:", error.message);
    console.error(
      "   Tip: run MongoDB locally with Docker — docker compose up -d (from project root)"
    );
    process.exit(1);
  }
};

export default connectDB;
