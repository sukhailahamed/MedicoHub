import jwt from "jsonwebtoken";
import doctorModel from "../models/doctorModel.js";

const authDoctor = async (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    const token = auth?.startsWith("Bearer ")
      ? auth.slice(7).trim()
      : auth?.trim();
    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized, login again" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "doctor") {
      return res
        .status(403)
        .json({ success: false, message: "Doctor access required" });
    }
    const doctor = await doctorModel.findById(decoded.id).select("isBlocked");
    if (!doctor) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized, login again" });
    }
    if (doctor.isBlocked) {
      return res.status(403).json({
        success: false,
        blocked: true,
        message: "Your account has been blocked by admin.",
      });
    }
    req.docId = decoded.id;
    next();
  } catch (e) {
    console.error(e);
    res
      .status(401)
      .json({ success: false, message: "Not authorized, login again" });
  }
};

export default authDoctor;
