import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/mongodb.js";
import connectCloudinary from "./config/cloudinary.js";
import adminRouter from "./routes/adminRoute.js";
import userRouter from "./routes/userRoute.js";
import doctorRouter from "./routes/doctorRoute.js";

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error(
    "Missing JWT_SECRET in .env — user login/register will not work."
  );
  process.exit(1);
}

// app config
const app = express();
const port = process.env.PORT || 4000;

// connect database
connectDB();
connectCloudinary();

// middlewares
app.use(express.json());
app.use(cors());

// api endpoints
app.use("/api/admin", adminRouter);
app.use("/api/user", userRouter);
app.use("/api/doctor", doctorRouter);

app.get("/", (req, res) => {
  res.send("API WORKING FANTASTIC");
});

app.listen(port, () => console.log("Server Started at port", port));
