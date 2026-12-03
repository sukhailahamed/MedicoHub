import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/mongodb.js";
import connectCloudinary from "./config/cloudinary.js";
import adminRouter from "./routes/adminRoute.js";
import userRouter from "./routes/userRoute.js";
import doctorRouter from "./routes/doctorRoute.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

if (!process.env.JWT_SECRET && !process.env.VERCEL) {
  console.error(
    "Missing JWT_SECRET in .env — user login/register will not work."
  );
  process.exit(1);
}

// app config
const app = express();
const port = process.env.PORT || 4000;

connectCloudinary();

// middlewares
app.use(express.json());
app.use(cors());

// ensure DB connection is ready for both local and serverless requests
app.use(async (req, res, next) => {
  if (req.path === "/") return next();
  try {
    await connectDB();
    next();
  } catch (e) {
    res
      .status(500)
      .json({ success: false, message: e.message || "Database connection error" });
  }
});

// api endpoints
app.use("/api/admin", adminRouter);
app.use("/api/user", userRouter);
app.use("/api/doctor", doctorRouter);

app.get("/", (req, res) => {
  res.send("API WORKING FANTASTIC");
});

app.get("/api", (req, res) => {
  res.send("API WORKING FANTASTIC");
});

if (!process.env.VERCEL) {
  connectDB();
  app.listen(port, () => console.log("Server Started at port", port));
}

export default app;
