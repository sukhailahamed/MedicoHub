import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
import DoctorCard from "./DoctorCard";

const RelatedDoctors = ({ speciality, docId }) => {
  const { doctors } = useContext(AppContext);
  const navigate = useNavigate();
  const [relDoc, setRelDocs] = useState([]);

  useEffect(() => {
    if (doctors.length > 0 && speciality) {
      const doctorsData = doctors.filter(
        (doc) => doc.speciality === speciality && doc._id !== docId
      );
      setRelDocs(doctorsData);
    }
  }, [doctors, speciality, docId]);

  return (
    <div className="flex flex-col items-center gap-4 my-16 text-navy md:mx-10">
      <h1 className="text-3xl font-semibold text-navy">Related Doctors</h1>
      <p className="sm:w-1/3 text-center text-sm text-navy/75">
        Simply browse through our extensive list of trusted doctors.
      </p>
      <div className="w-full grid grid-cols-auto gap-4 pt-5 gap-y-6 px-3 sm:px-0">
        {relDoc.slice(0, 5).map((item) => (
          <DoctorCard key={item._id} doctor={item} />
        ))}
      </div>
      <button
        onClick={() => {
          navigate("/doctors");
          window.scrollTo(0, 0);
        }}
        className="bg-surface/60 text-navy border border-secondary/50 hover:bg-secondary font-medium px-12 py-3 rounded-full mt-10 transition-colors cursor-pointer"
      >
        more
      </button>
    </div>
  );
};

export default RelatedDoctors;
