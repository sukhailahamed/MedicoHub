import express from "express";
import {
  loginAdmin,
  getAllPatients,
  getAllDoctors,
  updatePatientStatus,
  updateDoctorStatus,
  addDoctor,
} from "../controllers/adminController.js";
import upload from "../middlewares/multer.js";
import adminAuth from "../middlewares/adminAuth.js";

const adminRouter = express.Router();

adminRouter.post("/login", loginAdmin);
adminRouter.get("/patients", adminAuth, getAllPatients);
adminRouter.get("/doctors", adminAuth, getAllDoctors);
adminRouter.patch("/patients/:id/status", adminAuth, updatePatientStatus);
adminRouter.patch("/doctors/:id/status", adminAuth, updateDoctorStatus);

adminRouter.post(
  "/add-doctor",
  adminAuth,
  upload.single("image"),
  addDoctor
);

export default adminRouter;
