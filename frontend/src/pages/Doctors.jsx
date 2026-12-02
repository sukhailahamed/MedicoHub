import React, { useCallback, useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import DoctorCard from "../components/DoctorCard";

const SPECIALITIES = [
  "General physician",
  "Gynecologist",
  "Dermatologist",
  "Pediatricians",
  "Neurologist",
  "Gastroenterologist",
];

const Doctors = () => {
  const { speciality } = useParams();
  const { doctors } = useContext(AppContext);
  const [filterDoc, setFilterDoc] = useState([]);
  const [showFilter, setShowFilter] = useState(false);
  const navigate = useNavigate();

  const applyFilter = useCallback(() => {
    if (speciality) {
      setFilterDoc(doctors.filter((doc) => doc.speciality === speciality));
    } else {
      setFilterDoc(doctors);
    }
  }, [doctors, speciality]);

  useEffect(() => {
    applyFilter();
  }, [applyFilter]);

  return (
    <div>
      <p className="text-navy font-medium">
        Browse through the doctors specialist.
      </p>
      <div className="flex flex-col sm:flex-row items-start gap-5 mt-5">
        <button
          className={`py-1.5 px-4 border border-secondary rounded text-sm transition-all sm:hidden cursor-pointer ${
            showFilter
              ? "bg-primary text-white border-primary"
              : "text-navy bg-surface/30"
          }`}
          onClick={() => setShowFilter((prev) => !prev)}
        >
          Filters
        </button>

        <div
          className={`flex-col gap-3 text-sm text-navy/85 ${
            showFilter ? "flex" : "hidden sm:flex"
          }`}
        >
          {SPECIALITIES.map((item) => {
            const isActive = speciality === item;
            return (
              <p
                key={item}
                onClick={() =>
                  isActive
                    ? navigate("/doctors")
                    : navigate(`/doctors/${item}`)
                }
                className={`w-[94vw] sm:w-auto pl-3 py-1.5 pr-16 border rounded transition-all cursor-pointer ${
                  isActive
                    ? "bg-surface text-navy border-secondary font-medium"
                    : "border-surface hover:bg-surface/30 hover:border-secondary"
                }`}
              >
                {item}
              </p>
            );
          })}
        </div>

        <div className="w-full grid grid-cols-auto gap-4 gap-y-6">
          {filterDoc.length === 0 && (
            <p className="text-navy/70 col-span-full">
              No doctors match this filter. Ensure the backend is running and
              doctors are seeded.
            </p>
          )}
          {filterDoc.map((item) => (
            <DoctorCard key={item._id} doctor={item} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Doctors;
