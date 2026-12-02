import React, { useContext, useState } from "react";
import { assets } from "../assets/assets";
import { NavLink, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import Logo from "./Logo";

const Navbar = () => {
  const navigate = useNavigate();
  const { token, role, userData, doctorData, logout } = useContext(AppContext);
  const [showMenu, setShowMenu] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const profileSrc =
    role === "doctor"
      ? doctorData?.image || assets.profile_pic
      : userData?.image || assets.profile_pic;

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    navigate("/login");
  };

  return (
    <div className="flex items-center justify-between text-sm py-4 mb-5 border-b border-surface">
      <button
        type="button"
        onClick={() => navigate("/")}
        className="cursor-pointer active:scale-95 transition-transform duration-150 focus:outline-none"
        aria-label="MedicoHub Home"
      >
        <Logo variant="dark" />
      </button>

      <ul className="hidden md:flex items-start gap-6 font-medium text-navy">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `transition-colors hover:text-primary ${isActive ? "active text-primary" : ""}`
          }
        >
          <li className="py-1">HOME</li>
          <hr className="border-none outline-none h-0.5 bg-primary w-3/5 m-auto hidden" />
        </NavLink>
        <NavLink
          to="/doctors"
          className={({ isActive }) =>
            `transition-colors hover:text-primary ${isActive ? "active text-primary" : ""}`
          }
        >
          <li className="py-1">ALL DOCTORS</li>
          <hr className="border-none outline-none h-0.5 bg-primary w-3/5 m-auto hidden" />
        </NavLink>
        <NavLink
          to="/about"
          className={({ isActive }) =>
            `transition-colors hover:text-primary ${isActive ? "active text-primary" : ""}`
          }
        >
          <li className="py-1">ABOUT</li>
          <hr className="border-none outline-none h-0.5 bg-primary w-3/5 m-auto hidden" />
        </NavLink>
        <NavLink
          to="/contact"
          className={({ isActive }) =>
            `transition-colors hover:text-primary ${isActive ? "active text-primary" : ""}`
          }
        >
          <li className="py-1">CONTACT</li>
          <hr className="border-none outline-none h-0.5 bg-primary w-3/5 m-auto hidden" />
        </NavLink>
      </ul>

      <div className="flex items-center gap-4">
        {token ? (
          <div
            className="flex items-center gap-2 cursor-pointer relative"
            onClick={() => setShowDropdown(!showDropdown)}
            onMouseEnter={() => setShowDropdown(true)}
            onMouseLeave={() => setShowDropdown(false)}
          >
            {role === "admin" ? (
              <span className="px-3 py-1 rounded-full bg-navy text-white text-xs font-semibold">
                Admin
              </span>
            ) : (
              <img
                className="w-8 h-8 rounded-full object-cover border border-secondary"
                src={profileSrc}
                alt="Account profile"
              />
            )}
            <img className="w-2.5" src={assets.dropdown_icon} alt="Menu" />

            {showDropdown && (
              <div className="absolute top-0 right-0 pt-14 text-base font-medium text-navy z-20">
                <div className="min-w-48 bg-white border border-surface rounded-lg flex flex-col gap-2 p-3 shadow-lg">
                  {role === "admin" ? (
                    <p
                      onClick={() => navigate("/admin-dashboard")}
                      className="hover:text-primary hover:bg-surface/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors"
                    >
                      Admin Dashboard
                    </p>
                  ) : role === "doctor" ? (
                    <p
                      onClick={() => navigate("/doctor-dashboard")}
                      className="hover:text-primary hover:bg-surface/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors"
                    >
                      Doctor Dashboard
                    </p>
                  ) : (
                    <>
                      <p
                        onClick={() => navigate("/my-profile")}
                        className="hover:text-primary hover:bg-surface/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors"
                      >
                        My Profile
                      </p>
                      <p
                        onClick={() => navigate("/my-appointments")}
                        className="hover:text-primary hover:bg-surface/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors"
                      >
                        My Appointments
                      </p>
                    </>
                  )}
                  <p
                    onClick={handleLogout}
                    className="hover:bg-red-50 text-red-600 px-2.5 py-1.5 rounded cursor-pointer transition-colors"
                  >
                    Logout
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => navigate("/login")}
            className="bg-primary hover:bg-navy text-white px-8 py-3 rounded-full font-medium hidden md:block transition-colors cursor-pointer"
          >
            Create account
          </button>
        )}

        <img
          onClick={() => setShowMenu(true)}
          className="w-6 md:hidden cursor-pointer"
          src={assets.menu_icon}
          alt="Open navigation menu"
        />

        <div
          className={`${
            showMenu ? "fixed w-full" : "h-0 w-0"
          } md:hidden right-0 top-0 bottom-0 z-20 overflow-hidden bg-white transition-all`}
        >
          <div className="flex items-center justify-between px-5 py-6 border-b border-surface">
            <Logo variant="dark" />
            <img
              className="w-7 cursor-pointer"
              onClick={() => setShowMenu(false)}
              src={assets.cross_icon}
              alt="Close navigation menu"
            />
          </div>
          <ul className="flex flex-col items-center gap-2 mt-5 px-5 text-lg font-medium text-navy">
            <NavLink onClick={() => setShowMenu(false)} to="/">
              <p className="px-4 py-2 rounded inline-block">HOME</p>
            </NavLink>
            <NavLink onClick={() => setShowMenu(false)} to="/doctors">
              <p className="px-4 py-2 rounded inline-block">ALL DOCTORS</p>
            </NavLink>
            <NavLink onClick={() => setShowMenu(false)} to="/about">
              <p className="px-4 py-2 rounded inline-block">ABOUT</p>
            </NavLink>
            <NavLink onClick={() => setShowMenu(false)} to="/contact">
              <p className="px-4 py-2 rounded inline-block">CONTACT</p>
            </NavLink>
            {token && role === "admin" && (
              <NavLink onClick={() => setShowMenu(false)} to="/admin-dashboard">
                <p className="px-4 py-2 rounded inline-block">ADMIN DASHBOARD</p>
              </NavLink>
            )}
            {token && role === "doctor" && (
              <NavLink onClick={() => setShowMenu(false)} to="/doctor-dashboard">
                <p className="px-4 py-2 rounded inline-block">DOCTOR DASHBOARD</p>
              </NavLink>
            )}
            {!token && (
              <button
                onClick={() => {
                  setShowMenu(false);
                  navigate("/login");
                }}
                className="bg-primary hover:bg-navy text-white px-8 py-3 rounded-full mt-4 transition-colors"
              >
                Create account
              </button>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
