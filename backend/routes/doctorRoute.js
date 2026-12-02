import express from "express";
import {
  registerDoctor,
  loginDoctor,
  getDoctorProfile,
  getDoctorAppointments,
  listDoctors,
  getDoctor,
} from "../controllers/doctorController.js";
import authDoctor from "../middlewares/authDoctor.js";

const doctorRouter = express.Router();

doctorRouter.get("/list", listDoctors);
doctorRouter.post("/register", registerDoctor);
doctorRouter.post("/login", loginDoctor);
doctorRouter.get("/profile", authDoctor, getDoctorProfile);
doctorRouter.get("/appointments", authDoctor, getDoctorAppointments);
doctorRouter.get("/:id", getDoctor);

export default doctorRouter;
