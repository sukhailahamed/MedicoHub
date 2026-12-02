import React from "react";
import { useNavigate } from "react-router-dom";

const DoctorCard = ({ doctor }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => {
        navigate(`/appointment/${doctor._id}`);
        window.scrollTo(0, 0);
      }}
      className="border border-surface bg-white rounded-xl overflow-hidden cursor-pointer hover:-translate-y-2 hover:border-secondary hover:shadow-md transition-all duration-300"
    >
      <img
        className="bg-surface/40 w-full object-cover"
        src={doctor.image}
        alt={doctor.name}
      />
      <div className="p-4">
        <div className="flex items-center gap-2 text-sm text-emerald-600">
          <span className="w-2 h-2 bg-emerald-500 rounded-full" />
          <p>Available</p>
        </div>
        <p className="text-navy text-lg font-semibold mt-0.5">{doctor.name}</p>
        <p className="text-primary text-sm">{doctor.speciality}</p>
      </div>
    </div>
  );
};

export default DoctorCard;
