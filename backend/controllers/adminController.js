import validator from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import userModel from "../models/userModel.js";
import { getAdminConfig } from "../config/adminConfig.js";

const loginAdmin = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.json({
        success: false,
        message: "Username and password are required",
      });
    }

    const adminConfig = getAdminConfig();
    if (String(username).trim() !== adminConfig.username) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid admin credentials" });
    }

    const match = await bcrypt.compare(
      String(password),
      adminConfig.passwordHash
    );
    if (!match) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid admin credentials" });
    }

    const token = jwt.sign(
      { id: "admin", username: adminConfig.username, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      token,
      role: "admin",
      admin: { username: adminConfig.username },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Admin login failed" });
  }
};

const getAllPatients = async (req, res) => {
  try {
    const patients = await userModel
      .find({})
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, patients });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: e.message });
  }
};

const getAllDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel
      .find({})
      .select("-password")
      .sort({ createdAt: -1, date: -1 })
      .lean();
    res.json({ success: true, doctors });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: e.message });
  }
};

const updateAccountStatus = async (Model, label, req, res) => {
  try {
    const { id } = req.params;
    const record = await Model.findById(id).select("-password");
    if (!record) {
      return res
        .status(404)
        .json({ success: false, message: `${label} not found` });
    }

    const nextBlocked =
      typeof req.body?.isBlocked === "boolean"
        ? req.body.isBlocked
        : !record.isBlocked;

    record.isBlocked = nextBlocked;
    await record.save();

    res.json({
      success: true,
      [label.toLowerCase()]: record,
      message: `${label} account ${nextBlocked ? "blocked" : "unblocked"}`,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: e.message });
  }
};

const updatePatientStatus = (req, res) =>
  updateAccountStatus(userModel, "Patient", req, res);

const updateDoctorStatus = (req, res) =>
  updateAccountStatus(doctorModel, "Doctor", req, res);

// API for adding doctors
const addDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      speciality,
      degree,
      experience,
      about,
      fees,
      address,
    } = req.body;
    const imageFile = req.file;
    if (!imageFile) {
      return res.json({ success: false, message: "Image is required" });
    }

    if (
      !name ||
      !email ||
      !password ||
      !speciality ||
      !degree ||
      !experience ||
      !about ||
      !fees ||
      !address
    ) {
      return res.json({ success: false, message: "All fields are required" });
    }

    if (!validator.isEmail(email)) {
      return res.json({
        success: false,
        message: "Please enter a valid email",
      });
    }

    if (password.length < 8) {
      return res.json({
        success: false,
        message: "Please enter a strong password",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
      resource_type: "image",
    });
    const imageUrl = imageUpload.secure_url;

    const doctorData = {
      name,
      email,
      image: imageUrl,
      password: hashedPassword,
      speciality,
      degree,
      experience,
      about,
      fees,
      address: JSON.parse(address),
      date: Date.now(),
    };

    const newDoctor = new doctorModel(doctorData);
    await newDoctor.save();
    res.json({ success: true, message: "Doctor added successfully" });
  } catch (error) {
    console.error("Error adding doctor:", error);
    res
      .status(500)
      .json({ success: false, message: "Error. Please try again." });
  }
};

export {
  loginAdmin,
  getAllPatients,
  getAllDoctors,
  updatePatientStatus,
  updateDoctorStatus,
  addDoctor,
};
