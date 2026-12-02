import React, { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import RelatedDoctors from "../components/RelatedDoctors";
import api from "../api/axios";

const dateKey = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const Appointment = () => {
  const { docId } = useParams();
  const navigate = useNavigate();
  const { doctors, doctorsFromApi, currencySymbol, token, loadDoctors } =
    useContext(AppContext);
  const daysOfWeek = ["SUN", "MON", "TUE", "WED", "THUR", "FRI", "SAT"];
  const [docInfo, setDocInfo] = useState(null);
  const [docSlots, setDocSlots] = useState([]);
  const [slotIndex, setSlotIndex] = useState(0);
  const [slotTime, setSlotTime] = useState("");

  const mergeDoctor = (doc) => {
    if (!doc) return null;
    return {
      ...doc,
      slots_booked: doc.slots_booked || {},
    };
  };

  useEffect(() => {
    const fromList = doctors.find((doc) => doc._id === docId);
    if (fromList) {
      setDocInfo(mergeDoctor(fromList));
      return;
    }
    (async () => {
      try {
        const { data } = await api.get(`/doctor/${docId}`);
        if (data.success) setDocInfo(mergeDoctor(data.doctor));
        else toast.error("Doctor not found");
      } catch {
        toast.error("Could not load doctor");
      }
    })();
  }, [doctors, docId]);

  const getAvailableSlots = useCallback(() => {
    if (!docInfo) return;
    setDocSlots([]);
    setSlotTime("");
    const booked = docInfo.slots_booked || {};
    let today = new Date();

    for (let i = 0; i < 7; i++) {
      let currentDate = new Date(today);
      currentDate.setDate(today.getDate() + i);

      let endTime = new Date();
      endTime.setDate(today.getDate() + i);
      endTime.setHours(21, 0, 0, 0);

      if (today.getDate() === currentDate.getDate()) {
        currentDate.setHours(
          currentDate.getHours() > 10 ? currentDate.getHours() + 1 : 10
        );
        currentDate.setMinutes(currentDate.getMinutes() > 30 ? 30 : 0);
      } else {
        currentDate.setHours(10);
        currentDate.setMinutes(0);
      }

      const key = dateKey(currentDate);
      const taken = (booked[key] || []).map((t) =>
        String(t).trim().toLowerCase()
      );

      let timeSlots = [];
      while (currentDate < endTime) {
        let formattedTime = currentDate.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        if (!taken.includes(formattedTime.toLowerCase())) {
          timeSlots.push({
            datetime: new Date(currentDate),
            time: formattedTime,
          });
        }
        currentDate.setMinutes(currentDate.getMinutes() + 30);
      }
      setDocSlots((prev) => [...prev, timeSlots]);
    }
  }, [docInfo]);

  useEffect(() => {
    getAvailableSlots();
  }, [getAvailableSlots]);

  const bookAppointment = async () => {
    if (!doctorsFromApi) {
      toast.warning(
        "Start the backend and MongoDB to book. Demo doctors are for browsing only."
      );
      return;
    }
    if (!token) {
      toast.warning("Please login to book");
      navigate("/login");
      return;
    }
    if (!slotTime || !docSlots.length) {
      toast.warning("Please select a slot");
      return;
    }
    const daySlots = docSlots[slotIndex] || [];
    const picked = daySlots.find(
      (s) =>
        s.time === slotTime || s.time.toLowerCase() === slotTime.toLowerCase()
    );
    if (!picked) {
      toast.warning("Invalid slot");
      return;
    }
    try {
      const { data } = await api.post(
        "/user/book-appointment",
        {
          docId,
          slotDate: picked.datetime.getTime(),
          slotTime: picked.time,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success(data.message);
        await loadDoctors();
        const { data: docRes } = await api.get(`/doctor/${docId}`);
        if (docRes.success) setDocInfo(mergeDoctor(docRes.doctor));
        setSlotTime("");
      } else toast.error(data.message);
    } catch (e) {
      toast.error(e.response?.data?.message || "Booking failed");
    }
  };

  if (!docInfo) {
    return <p className="text-navy/75 py-20 text-center">Loading doctor…</p>;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-4">
        <div>
          <img
            className="bg-primary w-full sm:max-w-72 rounded-lg"
            src={docInfo.image}
            alt={docInfo.name}
          />
        </div>
        <div className="flex-1 border border-surface rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 mt-[-80px] sm:mt-0 shadow-xs">
          <p className="flex items-center gap-2 text-2xl font-semibold text-navy">
            {docInfo.name}{" "}
            <img
              className="w-5"
              src={assets.verified_icon}
              alt="Verified doctor"
            />
          </p>
          <div className="flex items-center gap-2 text-sm mt-1 text-navy/80">
            <p>
              {docInfo.degree} - {docInfo.speciality}
            </p>
            <span className="py-0.5 px-2.5 text-xs border border-secondary bg-surface/40 text-navy rounded-full font-medium">
              {docInfo.experience}
            </span>
          </div>
          <div>
            <p className="flex items-center gap-1 text-sm font-semibold text-navy mt-3">
              About <img src={assets.info_icon} alt="" />
            </p>
            <p className="text-sm text-navy/75 max-w-[700px] mt-1">
              {docInfo.about}
            </p>
          </div>
          <p className="text-navy/80 font-medium mt-4">
            Appointment fee:{" "}
            <span className="text-primary font-semibold">
              {currencySymbol}
              {docInfo.fees}
            </span>
          </p>
        </div>
      </div>

      <div className="sm:ml-72 sm:pl-4 mt-6 font-medium text-navy">
        <p className="text-base font-semibold">Booking slots</p>
        <div className="flex gap-3 items-center w-full overflow-x-scroll mt-4">
          {docSlots.length > 0 &&
            docSlots.map((item, index) => (
              <div
                key={index}
                onClick={() => {
                  setSlotIndex(index);
                  setSlotTime("");
                }}
                className={`text-center py-6 min-w-16 rounded-full cursor-pointer transition-colors ${
                  slotIndex === index
                    ? "bg-primary text-white"
                    : "border border-surface text-navy hover:bg-surface/35"
                } ${item.length === 0 ? "opacity-40 pointer-events-none" : ""}`}
              >
                <p>{item[0] && daysOfWeek[item[0].datetime.getDay()]}</p>
                <p>{item[0] && item[0].datetime.getDate()}</p>
              </div>
            ))}
        </div>

        <div className="flex items-center gap-3 w-full overflow-x-scroll mt-4 scroll-smooth">
          {docSlots.length > 0 &&
            docSlots[slotIndex]?.map((item, index) => (
              <p
                onClick={() => setSlotTime(item.time)}
                className={`text-sm font-normal flex-shrink-0 px-5 py-2 rounded-full cursor-pointer transition-colors ${
                  item.time === slotTime
                    ? "bg-primary text-white"
                    : "text-navy/70 border border-surface hover:bg-surface/35 hover:border-secondary"
                }`}
                key={index}
              >
                {item.time.toLowerCase()}
              </p>
            ))}
        </div>
        <button
          type="button"
          onClick={bookAppointment}
          className="bg-primary hover:bg-navy text-white text-sm font-medium px-14 py-3 rounded-full my-6 transition-colors cursor-pointer"
        >
          Book an appointment
        </button>
      </div>

      <RelatedDoctors docId={docId} speciality={docInfo.speciality} />
    </div>
  );
};

export default Appointment;
