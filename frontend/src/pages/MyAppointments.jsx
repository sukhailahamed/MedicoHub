import React, { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import api from "../api/axios";

const MyAppointments = () => {
  const { token, role, logout } = useContext(AppContext);
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!token || (role && role !== "patient")) return;
    try {
      const { data } = await api.get("/user/appointments", {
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
    if (!token || (role && role !== "patient")) {
      navigate("/login", { replace: true });
      return;
    }
    load();
  }, [token, role, navigate, load]);

  const formatWhen = (slotDate, slotTime) => {
    const d = new Date(slotDate);
    const dateStr = d.toLocaleDateString(undefined, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return `${dateStr} | ${slotTime}`;
  };

  const cancelAppt = async (appointmentId) => {
    try {
      const { data } = await api.post(
        "/user/cancel-appointment",
        { appointmentId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success(data.message);
        load();
      } else toast.error(data.message);
    } catch (e) {
      toast.error(e.response?.data?.message || "Cancel failed");
    }
  };

  if (!token || (role && role !== "patient")) return null;
  if (loading) {
    return <p className="text-navy/75 py-12">Loading appointments…</p>;
  }

  return (
    <div>
      <p className="pb-3 mt-12 text-lg font-semibold text-navy">
        My Appointments
      </p>
      <hr className="hr-gray" />

      {appointments.length === 0 ? (
        <p className="text-navy/70 py-8">No appointments yet.</p>
      ) : (
        <div>
          {appointments.map((item) => {
            const doc = item.docId;
            if (!doc) return null;
            return (
              <div
                key={item._id}
                className="grid grid-cols-[1fr_2fr] sm:flex sm:items-center sm:justify-between sm:gap-6 py-4 border-b border-surface"
              >
                <div>
                  <img
                    className="w-32 h-32 object-cover rounded-lg bg-surface/40 border border-surface"
                    src={doc.image}
                    alt={doc.name}
                  />
                </div>

                <div className="flex-1 text-sm ml-4 sm:ml-0 text-navy/80">
                  <p className="text-navy font-semibold text-base">
                    {doc.name}
                  </p>
                  <p className="text-primary">{doc.speciality}</p>
                  <p className="text-navy font-medium mt-1">Address:</p>
                  <p className="text-xs">{doc.address?.line1}</p>
                  <p className="text-xs">{doc.address?.line2}</p>
                  <p className="text-sm mt-1">
                    <span className="text-sm text-navy font-medium">
                      Date & Time:
                    </span>{" "}
                    {formatWhen(item.slotDate, item.slotTime)}
                  </p>
                </div>
                <div></div>

                <div className="flex flex-col gap-2 mt-4 sm:mt-0">
                  <button
                    type="button"
                    onClick={() =>
                      toast.info(
                        "Online payment can be wired with Stripe or Razorpay (placeholder)."
                      )
                    }
                    className="text-sm text-primary font-medium text-center sm:min-w-48 ml-4 py-2 border rounded border-secondary hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 cursor-pointer"
                  >
                    Pay Online
                  </button>
                  <button
                    type="button"
                    onClick={() => cancelAppt(item._id)}
                    className="text-sm text-navy/75 text-center sm:min-w-48 ml-4 py-2 border rounded border-surface hover:bg-red-600 hover:text-white hover:border-red-600 transition-all duration-300 cursor-pointer"
                  >
                    Cancel Appointment
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
