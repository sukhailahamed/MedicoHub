import React from "react";
import { assets } from "../assets/assets";

const Header = () => {
  return (
    <div className="flex flex-col md:flex-row flex-wrap bg-gradient-to-r from-navy to-primary rounded-xl px-6 md:px-10 lg:px-20 shadow-sm">
      {/* Left side */}
      <div className="md:w-1/2 flex flex-col items-start justify-center gap-4 py-10 m-auto md:py-[10vw] md:mb-[-30px]">
        <span className="inline-block bg-secondary/25 text-surface border border-secondary/40 text-xs font-medium px-3 py-1 rounded-full tracking-wide">
          MedicoHub Healthcare Network
        </span>
        <p className="text-3xl md:text-4xl lg:text-5xl text-white font-semibold leading-tight">
          Book Appointment <br />
          With Trusted Doctors
        </p>
        <div className="flex flex-col md:flex-row items-center gap-3 text-surface text-sm font-light">
          <img
            className="w-28"
            src={assets.group_profiles}
            alt="Trusted doctors"
          />
          <p>
            Simply browse through our extensive list of trusted doctors,{" "}
            <br className="hidden sm:block" />
            schedule your appointment hassle-free.
          </p>
        </div>

        <a
          href="#speciality"
          className="flex items-center gap-2 bg-white px-8 py-3 rounded-full text-navy font-medium text-sm m-auto md:m-0 hover:bg-surface hover:scale-105 transition-all duration-300 shadow-sm"
        >
          Book Appointment{" "}
          <img className="w-3" src={assets.arrow_icon} alt="" />
        </a>
      </div>

      {/* Right side */}
      <div className="md:w-1/2 relative">
        <img
          className="w-full md:absolute bottom-0 h-auto rounded-lg"
          src={assets.header_img}
          alt="MedicoHub medical team"
        />
      </div>
    </div>
  );
};

export default Header;
