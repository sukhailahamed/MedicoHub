import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../api/axios";
import { doctors as staticDoctors } from "../assets/assets";
import { AppContext } from "./appContext.js";

export { AppContext };

const AppContextProvider = (props) => {
  const currencySymbol = "$";
  const [doctors, setDoctors] = useState([]);
  const [doctorsFromApi, setDoctorsFromApi] = useState(true);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [role, setRole] = useState(localStorage.getItem("role") || "");
  const [userData, setUserData] = useState(null);
  const [doctorData, setDoctorData] = useState(null);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setToken("");
    setRole("");
    setUserData(null);
    setDoctorData(null);
  }, []);

  const loginSession = useCallback((newToken, newRole) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("role", newRole);
    setToken(newToken);
    setRole(newRole);
  }, []);

  const loadDoctors = useCallback(async () => {
    try {
      const { data } = await api.get("/doctor/list");
      if (data.success && Array.isArray(data.doctors)) {
        setDoctorsFromApi(true);
        setDoctors(data.doctors);
        return;
      }
      setDoctorsFromApi(true);
      setDoctors([]);
    } catch {
      setDoctorsFromApi(false);
      setDoctors(staticDoctors);
    }
  }, []);

  const loadUserData = useCallback(
    async (tokenOverride) => {
      const t = tokenOverride ?? token;
      if (!t) {
        setUserData(null);
        return;
      }
      try {
        const { data } = await api.get("/user/profile", {
          headers: { Authorization: `Bearer ${t}` },
        });
        if (data.success) setUserData(data.userData);
        else setUserData(null);
      } catch (e) {
        if (e.response?.status === 401 || e.response?.status === 403) {
          if (e.response?.data?.blocked) {
            toast.error(e.response.data.message);
          }
          logout();
        } else {
          setUserData(null);
        }
      }
    },
    [token, logout]
  );

  const loadDoctorData = useCallback(
    async (tokenOverride) => {
      const t = tokenOverride ?? token;
      if (!t) {
        setDoctorData(null);
        return;
      }
      try {
        const { data } = await api.get("/doctor/profile", {
          headers: { Authorization: `Bearer ${t}` },
        });
        if (data.success) setDoctorData(data.doctorData);
        else setDoctorData(null);
      } catch (e) {
        if (e.response?.status === 401 || e.response?.status === 403) {
          if (e.response?.data?.blocked) {
            toast.error(e.response.data.message);
          }
          logout();
        } else {
          setDoctorData(null);
        }
      }
    },
    [token, logout]
  );

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  useEffect(() => {
    if (!token) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      setUserData(null);
      setDoctorData(null);
      return;
    }

    localStorage.setItem("token", token);
    if (role) localStorage.setItem("role", role);

    if (role === "patient" || !role) {
      loadUserData();
      setDoctorData(null);
    } else if (role === "doctor") {
      loadDoctorData();
      setUserData(null);
    } else if (role === "admin") {
      setUserData(null);
      setDoctorData(null);
    }
  }, [token, role, loadUserData, loadDoctorData]);

  const value = {
    doctors,
    doctorsFromApi,
    currencySymbol,
    token,
    setToken,
    role,
    setRole,
    loginSession,
    logout,
    userData,
    setUserData,
    doctorData,
    setDoctorData,
    loadUserData,
    loadDoctorData,
    loadDoctors,
  };

  return (
    <AppContext.Provider value={value}>{props.children}</AppContext.Provider>
  );
};

export default AppContextProvider;
