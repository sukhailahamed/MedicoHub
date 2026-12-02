import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

const authUser = async (req, res, next) => {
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
    if (decoded.role !== "patient") {
      return res
        .status(403)
        .json({ success: false, message: "Patient access required" });
    }
    const user = await userModel.findById(decoded.id).select("isBlocked");
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Not authorized, login again" });
    }
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        blocked: true,
        message: "Your account has been blocked by admin.",
      });
    }
    req.userId = decoded.id;
    next();
  } catch (e) {
    console.error(e);
    res
      .status(401)
      .json({ success: false, message: "Not authorized, login again" });
  }
};

export default authUser;
