import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import validator from "validator";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";

const createDoctorToken = (id) =>
  jwt.sign({ id, role: "doctor" }, process.env.JWT_SECRET, { expiresIn: "7d" });

const registerDoctor = async (req, res) => {
  try {
    const { name, age, specialist, speciality, experience, email, password } =
      req.body;
    const chosenSpeciality = (speciality || specialist || "").trim();

    if (
      !name ||
      age == null ||
      age === "" ||
      !chosenSpeciality ||
      !experience ||
      !email ||
      !password
    ) {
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

    const exists = await doctorModel.findOne({ email: normalizedEmail });
    if (exists) {
      return res.json({
        success: false,
        message: "Doctor account already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const doctor = await doctorModel.create({
      name: String(name).trim(),
      age: parsedAge,
      speciality: chosenSpeciality,
      experience: String(experience).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      date: Date.now(),
      isBlocked: false,
    });

    const token = createDoctorToken(doctor._id.toString());
    res.json({
      success: true,
      token,
      role: "doctor",
      doctor: {
        _id: doctor._id,
        name: doctor.name,
        age: doctor.age,
        speciality: doctor.speciality,
        experience: doctor.experience,
        email: doctor.email,
      },
    });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

const loginDoctor = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.json({ success: false, message: "All fields are required" });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const doctor = await doctorModel.findOne({ email: normalizedEmail });
    if (!doctor) {
      return res.json({ success: false, message: "Doctor account not found" });
    }
    const match = await bcrypt.compare(password, doctor.password);
    if (!match) {
      return res.json({ success: false, message: "Invalid credentials" });
    }
    if (doctor.isBlocked) {
      return res.status(403).json({
        success: false,
        blocked: true,
        message: "Your account has been blocked by admin.",
      });
    }
    const token = createDoctorToken(doctor._id.toString());
    res.json({
      success: true,
      token,
      role: "doctor",
      doctor: {
        _id: doctor._id,
        name: doctor.name,
        age: doctor.age,
        speciality: doctor.speciality,
        experience: doctor.experience,
        email: doctor.email,
      },
    });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

const getDoctorProfile = async (req, res) => {
  try {
    const doctor = await doctorModel
      .findById(req.docId)
      .select("-password")
      .lean();
    if (!doctor) {
      return res.json({ success: false, message: "Doctor not found" });
    }
    res.json({ success: true, doctorData: doctor });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

const getDoctorAppointments = async (req, res) => {
  try {
    const appointments = await appointmentModel
      .find({ docId: req.docId, cancelled: false })
      .populate({ path: "userId", select: "name email age gender phone" })
      .sort({ slotDate: 1 })
      .lean();
    res.json({ success: true, appointments });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

const listDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel
      .find({ isBlocked: { $ne: true } })
      .select("-password")
      .lean();
    res.json({ success: true, doctors });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

const getDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await doctorModel.findById(id).select("-password").lean();
    if (!doctor || doctor.isBlocked) {
      return res.json({ success: false, message: "Doctor not found" });
    }
    res.json({ success: true, doctor });
  } catch (e) {
    console.error(e);
    res.json({ success: false, message: e.message });
  }
};

export {
  registerDoctor,
  loginDoctor,
  getDoctorProfile,
  getDoctorAppointments,
  listDoctors,
  getDoctor,
};
