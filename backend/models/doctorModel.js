import mongoose from "mongoose";

const DEFAULT_DOCTOR_IMAGE =
  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop";

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    age: { type: Number },
    image: { type: String, default: DEFAULT_DOCTOR_IMAGE },
    speciality: { type: String, required: true },
    degree: { type: String, default: "MBBS" },
    experience: { type: String, required: true },
    about: {
      type: String,
      default:
        "Dedicated specialist committed to comprehensive patient care on MedicoHub.",
    },
    available: { type: Boolean, default: true },
    fees: { type: Number, default: 50 },
    address: { type: Object, default: { line1: "", line2: "" } },
    date: { type: Number, required: true },
    slots_booked: { type: Object, default: {} },
    isBlocked: { type: Boolean, default: false },
  },
  { minimize: false, timestamps: true }
);

const doctorModel =
  mongoose.models.doctor || mongoose.model("doctor", doctorSchema);

export default doctorModel;
