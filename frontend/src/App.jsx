import React, { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Doctors from "./pages/Doctors";
import Login from "./pages/Login";
import About from "./pages/About";
import Contact from "./pages/Contact";
import MyProfile from "./pages/MyProfile";
import MyAppointments from "./pages/MyAppointments";
import Appointment from "./pages/Appointment";
import AdminDashboard from "./pages/AdminDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Footer from "./components/Footer";

const ROUTE_TITLES = [
  { match: (p) => p === "/", title: "MedicoHub | Trusted Doctor Appointments" },
  { match: (p) => p.startsWith("/doctors"), title: "All Doctors | MedicoHub" },
  { match: (p) => p === "/about", title: "About | MedicoHub" },
  { match: (p) => p === "/contact", title: "Contact | MedicoHub" },
  { match: (p) => p === "/login", title: "Account & Login | MedicoHub" },
  { match: (p) => p === "/my-profile", title: "My Profile | MedicoHub" },
  { match: (p) => p === "/my-appointments", title: "My Appointments | MedicoHub" },
  { match: (p) => p === "/doctor-dashboard", title: "Doctor Dashboard | MedicoHub" },
  { match: (p) => p === "/admin-dashboard", title: "Admin Dashboard | MedicoHub" },
  { match: (p) => p.startsWith("/appointment"), title: "Book Appointment | MedicoHub" },
];

const App = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const found = ROUTE_TITLES.find((r) => r.match(pathname));
    document.title = found ? found.title : "MedicoHub";
  }, [pathname]);

  return (
    <div className="mx-4 sm:mx-[10%] text-navy">
      <ToastContainer position="top-right" />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:speciality" element={<Doctors />} />
        <Route path="/login" element={<Login />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/my-profile" element={<MyProfile />} />
        <Route path="/my-appointments" element={<MyAppointments />} />
        <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/appointment/:docId" element={<Appointment />} />
      </Routes>
      <Footer />
    </div>
  );
};

export default App;
