import React from "react";

const Logo = ({ variant = "dark", className = "" }) => {
  const isLight = variant === "light";

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        className="w-9 h-9 shrink-0"
        viewBox="0 0 46 46"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="46"
          height="46"
          rx="12"
          fill={isLight ? "#60C1E5" : "#1B365D"}
        />
        <rect
          x="3"
          y="3"
          width="40"
          height="40"
          rx="10"
          fill="#005A9C"
        />
        <path
          d="M20 11C20 9.89543 20.8954 9 22 9H24C25.1046 9 26 9.89543 26 11V20H35C36.1046 20 37 20.8954 37 22V24C37 25.1046 36.1046 26 35 26H26V35C26 36.1046 25.1046 37 24 37H22C20.8954 37 20 36.1046 20 35V26H11C9.89543 26 9 25.1046 9 24V22C9 20.8954 9.89543 20 11 20H20V11Z"
          fill="#A0E0EF"
        />
        <circle cx="35.5" cy="10.5" r="3.5" fill="#60C1E5" />
      </svg>
      <span
        className={`text-2xl font-bold tracking-tight ${
          isLight ? "text-white" : "text-[#1B365D]"
        }`}
      >
        Medico
        <span className={isLight ? "text-[#60C1E5]" : "text-[#005A9C]"}>
          Hub
        </span>
      </span>
    </div>
  );
};

export default Logo;
