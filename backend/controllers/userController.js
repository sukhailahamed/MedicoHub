import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import validator from "validator";
import userModel from "../models/userModel.js";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";

const createToken = (id) =>
  jwt.sign({ id, role: "patient" }, process.env.JWT_SECRET, { expiresIn: "7d" });

const registerUser = async (req, res) => {
  try {
    const { name, age, gender, email, password } = req.body;
    if (!name || age == null || age === "" || !gender || !email || !password) {
      return res.json({ success: false, message: "All fields are required" });
    }
    const parsedAge = Number(age);
    if (!Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      return res.json({ success: false, message: "Please enter a valid age" });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!validator.isEmail(normalizedEmail)) {
      return res.json({ success: false, message: "Invalid email" });
    }
    if (String(password).length < 8) {
      return res.json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }
    const exists = await userModel.findOne({ email: normalizedEmail });
    if (exists) {
      return res.json({ success: false, message: "User already exists" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);
    const user = await userModel.create({
      name: String(name).trim(),
      age: parsedAge,
      gender: String(gender).trim(),
      email: normalizedEmail,
      password: hashed,
      isBlocked: false,
    });
    const token = createToken(user._id.toString());
    res.json({
      success: true,
      token,
      role: "patient",
      user: {
        _id: user._id,
        name: user.name,
        age: user.age,
        gender: user.gender,
        email: user.email,
      },
    });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.json({ success: false, message: "All fields are required" });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await userModel.findOne({ email: normalizedEmail });
    if (!user) {
      return res.json({ success: false, message: "User does not exist" });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.json({ success: false, message: "Invalid credentials" });
    }
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        blocked: true,
        message: "Your account has been blocked by admin.",
      });
    }
    const token = createToken(user._id.toString());
    res.json({
      success: true,
      token,
      role: "patient",
      user: {
        _id: user._id,
        name: user.name,
        age: user.age,
        gender: user.gender,
        email: user.email,
      },
    });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.userId).select("-password");
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }
    res.json({ success: true, userData: user });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, address, gender, dob, age } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (phone !== undefined) update.phone = phone;
    if (address !== undefined) update.address = address;
    if (gender !== undefined) update.gender = gender;
    if (dob !== undefined) update.dob = dob;
    if (age !== undefined && age !== "") {
      const parsedAge = Number(age);
      if (Number.isInteger(parsedAge) && parsedAge >= 1 && parsedAge <= 120) {
        update.age = parsedAge;
      }
    }
    const user = await userModel
      .findByIdAndUpdate(req.userId, update, { new: true })
      .select("-password");
    res.json({ success: true, userData: user, message: "Profile updated" });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

const slotDateKey = (slotDateMs) => {
  const d = new Date(slotDateMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const bookAppointment = async (req, res) => {
  try {
    const { docId, slotDate, slotTime } = req.body;
    const userId = req.userId;
    if (!docId || slotDate == null || !slotTime) {
      return res.json({
        success: false,
        message: "Missing appointment details",
      });
    }
    const slotMs = Number(slotDate);
    if (Number.isNaN(slotMs)) {
      return res.json({ success: false, message: "Invalid slot date" });
    }
    const doctor = await doctorModel.findById(docId);
    if (!doctor || doctor.isBlocked) {
      return res.json({ success: false, message: "Doctor not found" });
    }
    const key = slotDateKey(slotMs);
    const booked = { ...(doctor.slots_booked || {}) };
    const times = [...(booked[key] || [])];
    const norm = (t) => String(t).trim().toLowerCase();
    if (times.some((t) => norm(t) === norm(slotTime))) {
      return res.json({ success: false, message: "Slot no longer available" });
    }
    times.push(slotTime.trim());
    booked[key] = times;
    doctor.slots_booked = booked;
    await doctor.save();

    await appointmentModel.create({
      userId,
      docId,
      slotDate: slotMs,
      slotTime: slotTime.trim(),
      cancelled: false,
    });
    res.json({ success: true, message: "Appointment booked" });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

const listAppointments = async (req, res) => {
  try {
    const list = await appointmentModel
      .find({ userId: req.userId, cancelled: false })
      .populate({ path: "docId", select: "-password" })
      .sort({ slotDate: 1 })
      .lean();
    res.json({ success: true, appointments: list });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

const cancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    if (!appointmentId) {
      return res.json({ success: false, message: "Appointment id required" });
    }
    const appt = await appointmentModel.findOne({
      _id: appointmentId,
      userId: req.userId,
    });
    if (!appt || appt.cancelled) {
      return res.json({ success: false, message: "Appointment not found" });
    }
    const doctor = await doctorModel.findById(appt.docId);
    if (doctor) {
      const key = slotDateKey(appt.slotDate);
      const booked = { ...(doctor.slots_booked || {}) };
      const times = (booked[key] || []).filter(
        (t) =>
          String(t).trim().toLowerCase() !==
          String(appt.slotTime).trim().toLowerCase()
      );
      if (times.length) booked[key] = times;
      else delete booked[key];
      doctor.slots_booked = booked;
      await doctor.save();
    }
    appt.cancelled = true;
    await appt.save();
    res.json({ success: true, message: "Appointment cancelled" });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

export {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  bookAppointment,
  listAppointments,
  cancelAppointment,
};
