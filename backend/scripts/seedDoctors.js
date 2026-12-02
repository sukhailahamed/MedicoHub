import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";
import doctorModel from "../models/doctorModel.js";
import { resolveMongoUri } from "../utils/resolveMongoUri.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const SEED_DOCTORS = [
  {
    name: "Dr. Richard James",
    email: "richard.james@docease.demo",
    speciality: "General physician",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 50,
    address: { line1: "17th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Emily Larson",
    email: "emily.larson@docease.demo",
    speciality: "Gynecologist",
    degree: "MBBS",
    experience: "3 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 60,
    address: { line1: "27th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Sarah Patel",
    email: "sarah.patel@docease.demo",
    speciality: "Dermatologist",
    degree: "MBBS",
    experience: "1 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 30,
    address: { line1: "37th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1594824476967-48c8b964273d?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Christopher Lee",
    email: "christopher.lee@docease.demo",
    speciality: "Pediatricians",
    degree: "MBBS",
    experience: "2 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 40,
    address: { line1: "47th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Nashmiya Fathima",
    email: "nashmiya.fathima@docease.demo",
    speciality: "Neurologist",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 50,
    address: { line1: "57th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Andrew Williams",
    email: "andrew.williams@docease.demo",
    speciality: "Neurologist",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 50,
    address: { line1: "57th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Christopher Davis",
    email: "christopher.davis@docease.demo",
    speciality: "General physician",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 50,
    address: { line1: "17th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Timothy White",
    email: "timothy.white@docease.demo",
    speciality: "Gynecologist",
    degree: "MBBS",
    experience: "3 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 60,
    address: { line1: "27th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1612349316228-5942a9b489c2?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Ava Mitchell",
    email: "ava.mitchell@docease.demo",
    speciality: "Dermatologist",
    degree: "MBBS",
    experience: "1 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 30,
    address: { line1: "37th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1527613426441-4da17471b66d?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Jeffrey King",
    email: "jeffrey.king@docease.demo",
    speciality: "Pediatricians",
    degree: "MBBS",
    experience: "2 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 40,
    address: { line1: "47th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1580281657524-7b9ce3c9f1a5?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Zoe Kelly",
    email: "zoe.kelly@docease.demo",
    speciality: "Gastroenterologist",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 50,
    address: { line1: "57th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Patrick Harris",
    email: "patrick.harris@docease.demo",
    speciality: "Neurologist",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 50,
    address: { line1: "57th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Chloe Evans",
    email: "chloe.evans@docease.demo",
    speciality: "General physician",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 50,
    address: { line1: "17th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Ryan Martinez",
    email: "ryan.martinez@docease.demo",
    speciality: "Gynecologist",
    degree: "MBBS",
    experience: "3 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 60,
    address: { line1: "27th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1622902046580-2b47f01feda8?w=400&h=400&fit=crop",
  },
  {
    name: "Dr. Amelia Hill",
    email: "amelia.hill@docease.demo",
    speciality: "Dermatologist",
    degree: "MBBS",
    experience: "1 Years",
    about:
      "Committed to comprehensive medical care, preventive medicine, and effective treatment strategies.",
    fees: 30,
    address: { line1: "37th Cross, Richmond", line2: "Circle, Ring Road, London" },
    image:
      "https://images.unsplash.com/photo-1594824476967-48c8b964273d?w=400&h=400&fit=crop",
  },
];

async function seed() {
  const uri = resolveMongoUri(process.env.MONGODB_URI);
  if (!uri) {
    console.error("Set MONGODB_URI in backend/.env");
    process.exit(1);
  }
  await mongoose.connect(uri);
  const count = await doctorModel.countDocuments();
  if (count > 0) {
    console.log(`Skipping seed: ${count} doctors already in database.`);
    await mongoose.disconnect();
    return;
  }
  const salt = await bcrypt.genSalt(10);
  const hashed = await bcrypt.hash("DoctorSeed!123", salt);
  const now = Date.now();
  for (const d of SEED_DOCTORS) {
    await doctorModel.create({
      ...d,
      password: hashed,
      date: now,
      available: true,
      slots_booked: {},
    });
  }
  console.log(`Seeded ${SEED_DOCTORS.length} doctors.`);
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
