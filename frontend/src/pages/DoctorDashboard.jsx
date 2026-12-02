import React, { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import api from "../api/axios";

const DoctorDashboard = () => {
  const { token, role, doctorData, logout } = useContext(AppContext);
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAppointments = useCallback(async () => {
    if (!token || role !== "doctor") return;
    try {
      const { data } = await api.get("/doctor/appointments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) setAppointments(data.appointments);
      else setAppointments([]);
    } catch (e) {
      if (e.response?.status === 401 || e.response?.status === 403) {
        if (e.response?.data?.blocked) {
          toast.error(e.response.data.message);
        }
        logout();
        navigate("/login");
      } else {
        setAppointments([]);
      }
    } finally {
      setLoading(false);
    }
  }, [token, role, logout, navigate]);

  useEffect(() => {
    if (!token || role !== "doctor") {
      navigate("/login", { replace: true });
      return;
    }
    loadAppointments();
  }, [token, role, navigate, loadAppointments]);

  if (!token || role !== "doctor") return null;

  const formatWhen = (slotDate, slotTime) => {
    const d = new Date(slotDate);
    const dateStr = d.toLocaleDateString(undefined, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return `${dateStr} | ${slotTime}`;
  };

  return (
    <div className="py-6 space-y-8 text-navy">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-surface pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-navy">
            MedicoHub Doctor Dashboard
          </h1>
          <p className="text-sm text-navy/75 mt-1">
            View your registered profile details and upcoming patient
            appointments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="self-start sm:self-auto border border-primary text-primary hover:bg-primary hover:text-white px-5 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer"
        >
          Logout
        </button>
      </div>

      {doctorData && (
        <div className="flex flex-col sm:flex-row gap-6 items-start border border-surface bg-surface/15 rounded-xl p-6">
          <img
            src={doctorData.image}
            alt={doctorData.name}
            className="w-28 h-28 rounded-xl object-cover border border-secondary bg-white"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm flex-1">
            <p className="sm:col-span-2 text-xl font-semibold text-navy">
              {doctorData.name}
            </p>
            <p>
              <span className="font-semibold text-navy">Specialist:</span>{" "}
              <span className="text-primary">{doctorData.speciality}</span>
            </p>
            <p>
              <span className="font-semibold text-navy">Experience:</span>{" "}
              {doctorData.experience}
            </p>
            <p>
              <span className="font-semibold text-navy">Age:</span>{" "}
              {doctorData.age ?? "N/A"}
            </p>
            <p>
              <span className="font-semibold text-navy">Email:</span>{" "}
              <span className="text-primary">{doctorData.email}</span>
            </p>
          </div>
        </div>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-navy">
          Scheduled Appointments ({appointments.length})
        </h2>

        {loading ? (
          <p className="text-navy/75">Loading appointments…</p>
        ) : appointments.length === 0 ? (
          <p className="text-sm text-navy/70 border border-surface rounded-xl p-6">
            No scheduled appointments yet.
          </p>
        ) : (
          <div className="overflow-x-auto border border-surface rounded-xl bg-white shadow-xs">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface/35 text-navy font-semibold border-b border-surface">
                <tr>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Age</th>
                  <th className="py-3 px-4">Gender</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface/70">
                {appointments.map((item) => (
                  <tr key={item._id} className="hover:bg-surface/15">
                    <td className="py-3 px-4 font-medium text-navy">
                      {item.userId?.name || "Patient"}
                    </td>
                    <td className="py-3 px-4">{item.userId?.age ?? "N/A"}</td>
                    <td className="py-3 px-4">
                      {item.userId?.gender || "Not Selected"}
                    </td>
                    <td className="py-3 px-4 text-primary">
                      {item.userId?.email || "N/A"}
                    </td>
                    <td className="py-3 px-4">
                      {formatWhen(item.slotDate, item.slotTime)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default DoctorDashboard;
