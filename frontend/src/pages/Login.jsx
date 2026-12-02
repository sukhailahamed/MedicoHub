import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import api from "../api/axios";
import Logo from "../components/Logo";

const LOGIN_ROLES = [
  { id: "patient", label: "Patient Login" },
  { id: "doctor", label: "Doctor Login" },
  { id: "admin", label: "Admin Login" },
];

const SPECIALITIES = [
  "General physician",
  "Gynecologist",
  "Dermatologist",
  "Pediatricians",
  "Neurologist",
  "Gastroenterologist",
];

const DASHBOARD_BY_ROLE = {
  patient: "/my-appointments",
  doctor: "/doctor-dashboard",
  admin: "/admin-dashboard",
};

const Login = () => {
  const [loginRole, setLoginRole] = useState("patient");
  const [mode, setMode] = useState("Login");

  // Shared fields
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Patient registration field
  const [gender, setGender] = useState("Male");

  // Doctor registration fields
  const [speciality, setSpeciality] = useState(SPECIALITIES[0]);
  const [experience, setExperience] = useState("");

  // Admin login field
  const [username, setUsername] = useState("");

  const navigate = useNavigate();
  const {
    token,
    role,
    loginSession,
    loadUserData,
    loadDoctorData,
    loadDoctors,
  } = useContext(AppContext);

  useEffect(() => {
    if (token && role && DASHBOARD_BY_ROLE[role]) {
      navigate(DASHBOARD_BY_ROLE[role], { replace: true });
    }
  }, [token, role, navigate]);

  const handleRoleSwitch = (nextRole) => {
    setLoginRole(nextRole);
    if (nextRole === "admin") {
      setMode("Login");
    }
    setPassword("");
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    try {
      if (loginRole === "admin") {
        const { data } = await api.post("/admin/login", { username, password });
        if (data.success) {
          loginSession(data.token, "admin");
          toast.success("Admin logged in");
          navigate("/admin-dashboard");
        } else {
          toast.error(data.message);
        }
        return;
      }

      if (loginRole === "doctor") {
        if (mode === "Sign Up") {
          const { data } = await api.post("/doctor/register", {
            name,
            age: Number(age),
            speciality,
            experience,
            email,
            password,
          });
          if (data.success) {
            loginSession(data.token, "doctor");
            await loadDoctorData(data.token);
            await loadDoctors();
            toast.success("Doctor account created");
            navigate("/doctor-dashboard");
          } else {
            toast.error(data.message);
          }
        } else {
          const { data } = await api.post("/doctor/login", { email, password });
          if (data.success) {
            loginSession(data.token, "doctor");
            await loadDoctorData(data.token);
            toast.success("Logged in as Doctor");
            navigate("/doctor-dashboard");
          } else {
            toast.error(data.message);
          }
        }
        return;
      }

      // Patient auth
      if (mode === "Sign Up") {
        const { data } = await api.post("/user/register", {
          name,
          age: Number(age),
          gender,
          email,
          password,
        });
        if (data.success) {
          loginSession(data.token, "patient");
          await loadUserData(data.token);
          toast.success("Patient account created");
          navigate("/my-appointments");
        } else {
          toast.error(data.message);
        }
      } else {
        const { data } = await api.post("/user/login", { email, password });
        if (data.success) {
          loginSession(data.token, "patient");
          await loadUserData(data.token);
          toast.success("Logged in as Patient");
          navigate("/my-appointments");
        } else {
          toast.error(data.message);
        }
      }
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || "Request failed");
    }
  };

  const isSignUp = loginRole !== "admin" && mode === "Sign Up";

  const roleHeading =
    loginRole === "admin"
      ? "Admin Login"
      : loginRole === "doctor"
      ? isSignUp
        ? "Doctor Registration"
        : "Doctor Login"
      : isSignUp
      ? "Patient Registration"
      : "Patient Login";

  const roleSubtext =
    loginRole === "admin"
      ? "Sign in with your MedicoHub administrator credentials."
      : loginRole === "doctor"
      ? isSignUp
        ? "Create your MedicoHub doctor account to manage consultations."
        : "Log in to access your MedicoHub doctor dashboard."
      : isSignUp
      ? "Create your MedicoHub patient account to book appointments."
      : "Log in to manage your appointments on MedicoHub.";

  return (
    <form
      onSubmit={onSubmitHandler}
      className="min-h-[80vh] flex items-center py-8"
    >
      <div className="flex flex-col gap-3 m-auto items-start p-7 sm:p-8 w-full max-w-md border border-surface bg-white rounded-xl text-navy text-sm shadow-lg">
        <Logo variant="dark" className="mb-1" />

        {/* Three Login Options */}
        <div
          className="grid grid-cols-3 gap-1.5 w-full bg-surface/35 p-1 rounded-lg border border-surface"
          role="tablist"
          aria-label="Login role options"
        >
          {LOGIN_ROLES.map((item) => {
            const active = loginRole === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleRoleSwitch(item.id)}
                className={`py-2 px-2 rounded-md text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-primary text-white shadow-xs"
                    : "text-navy hover:bg-surface/60"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <p className="text-2xl font-semibold text-navy mt-1">{roleHeading}</p>
        <p className="text-navy/75">{roleSubtext}</p>

        {loginRole === "admin" ? (
          <>
            <div className="w-full">
              <p className="font-medium text-navy">Username</p>
              <input
                className="border border-secondary/60 rounded w-full p-2 mt-1 focus:outline-none focus:border-primary bg-surface/10"
                type="text"
                autoComplete="username"
                onChange={(e) => setUsername(e.target.value)}
                value={username}
                required
              />
            </div>
            <div className="w-full">
              <p className="font-medium text-navy">Password</p>
              <input
                className="border border-secondary/60 rounded w-full p-2 mt-1 focus:outline-none focus:border-primary bg-surface/10"
                type="password"
                autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                required
              />
            </div>
          </>
        ) : (
          <>
            {isSignUp && (
              <>
                <div className="w-full">
                  <p className="font-medium text-navy">Name</p>
                  <input
                    className="border border-secondary/60 rounded w-full p-2 mt-1 focus:outline-none focus:border-primary bg-surface/10"
                    type="text"
                    onChange={(e) => setName(e.target.value)}
                    value={name}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 w-full">
                  <div>
                    <p className="font-medium text-navy">Age</p>
                    <input
                      className="border border-secondary/60 rounded w-full p-2 mt-1 focus:outline-none focus:border-primary bg-surface/10"
                      type="number"
                      min={1}
                      max={120}
                      onChange={(e) => setAge(e.target.value)}
                      value={age}
                      required
                    />
                  </div>

                  {loginRole === "patient" ? (
                    <div>
                      <p className="font-medium text-navy">Gender</p>
                      <select
                        className="border border-secondary/60 rounded w-full p-2 mt-1 focus:outline-none focus:border-primary bg-surface/10"
                        onChange={(e) => setGender(e.target.value)}
                        value={gender}
                        required
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  ) : (
                    <div>
                      <p className="font-medium text-navy">Experience</p>
                      <input
                        className="border border-secondary/60 rounded w-full p-2 mt-1 focus:outline-none focus:border-primary bg-surface/10"
                        type="text"
                        placeholder="e.g. 4 Years"
                        onChange={(e) => setExperience(e.target.value)}
                        value={experience}
                        required
                      />
                    </div>
                  )}
                </div>

                {loginRole === "doctor" && (
                  <div className="w-full">
                    <p className="font-medium text-navy">Specialist</p>
                    <select
                      className="border border-secondary/60 rounded w-full p-2 mt-1 focus:outline-none focus:border-primary bg-surface/10"
                      onChange={(e) => setSpeciality(e.target.value)}
                      value={speciality}
                      required
                    >
                      {SPECIALITIES.map((spec) => (
                        <option key={spec} value={spec}>
                          {spec}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}

            <div className="w-full">
              <p className="font-medium text-navy">Email</p>
              <input
                className="border border-secondary/60 rounded w-full p-2 mt-1 focus:outline-none focus:border-primary bg-surface/10"
                type="email"
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                required
              />
            </div>

            <div className="w-full">
              <p className="font-medium text-navy">Password</p>
              <input
                className="border border-secondary/60 rounded w-full p-2 mt-1 focus:outline-none focus:border-primary bg-surface/10"
                type="password"
                autoComplete={isSignUp ? "new-password" : "current-password"}
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                required
                minLength={8}
              />
            </div>
          </>
        )}

        <button
          type="submit"
          className="bg-primary hover:bg-navy text-white w-full py-2.5 rounded-md text-base font-medium transition-colors cursor-pointer mt-1"
        >
          {loginRole === "admin"
            ? "Login as Admin"
            : isSignUp
            ? "Create Account"
            : "Login"}
        </button>

        {loginRole !== "admin" && (
          <>
            {isSignUp ? (
              <p className="text-navy/80">
                Already have an account?{" "}
                <span
                  onClick={() => setMode("Login")}
                  className="text-primary font-medium underline cursor-pointer hover:text-navy"
                >
                  Login here
                </span>
              </p>
            ) : (
              <p className="text-navy/80">
                Create a new{" "}
                {loginRole === "doctor" ? "doctor" : "patient"} account?{" "}
                <span
                  onClick={() => setMode("Sign Up")}
                  className="text-primary font-medium underline cursor-pointer hover:text-navy"
                >
                  click here
                </span>
              </p>
            )}
          </>
        )}
      </div>
    </form>
  );
};

export default Login;
