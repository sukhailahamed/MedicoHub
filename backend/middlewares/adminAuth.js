import jwt from "jsonwebtoken";
import { getAdminConfig } from "../config/adminConfig.js";

const adminAuth = (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    const token = auth?.startsWith("Bearer ")
      ? auth.slice(7).trim()
      : auth?.trim();

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const { username } = getAdminConfig();
      if (decoded.role === "admin" && decoded.username === username) {
        req.adminUsername = decoded.username;
        return next();
      }
      return res
        .status(403)
        .json({ success: false, message: "Admin access required" });
    }

    const key = process.env.ADMIN_API_KEY;
    if (key && req.headers["x-admin-key"] === key) {
      return next();
    }

    return res
      .status(401)
      .json({ success: false, message: "Admin authorization required" });
  } catch (e) {
    console.error(e);
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired admin session" });
  }
};

export default adminAuth;
