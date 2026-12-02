import React from "react";
import { useNavigate } from "react-router-dom";
import Logo from "./Logo";

const Footer = () => {
  const navigate = useNavigate();

  const goTo = (path) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-navy text-white rounded-2xl px-6 sm:px-10 md:px-14 pt-12 pb-6 mt-28 mb-8">
      <div className="flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-12 pb-10 text-sm">
        {/* left section */}
        <div>
          <button
            type="button"
            onClick={() => goTo("/")}
            className="mb-5 cursor-pointer active:scale-95 transition-transform duration-150 focus:outline-none"
            aria-label="MedicoHub Home"
          >
            <Logo variant="light" />
          </button>
          <p className="w-full md:w-2/3 text-surface/90 leading-6">
            MedicoHub connects patients with trusted healthcare specialists for
            fast, reliable appointment booking and seamless care management.
          </p>
        </div>

        {/* center section */}
        <div>
          <p className="text-lg font-semibold text-white mb-5 tracking-wide">
            COMPANY
          </p>
          <ul className="flex flex-col gap-2.5 text-surface/85">
            <li
              onClick={() => goTo("/")}
              className="cursor-pointer hover:text-secondary transition-colors"
            >
              Home
            </li>
            <li
              onClick={() => goTo("/about")}
              className="cursor-pointer hover:text-secondary transition-colors"
            >
              About us
            </li>
            <li
              onClick={() => goTo("/contact")}
              className="cursor-pointer hover:text-secondary transition-colors"
            >
              Contact us
            </li>
            <li
              onClick={() => goTo("/doctors")}
              className="cursor-pointer hover:text-secondary transition-colors"
            >
              All Doctors
            </li>
          </ul>
        </div>

        {/* right section */}
        <div>
          <p className="text-lg font-semibold text-white mb-5 tracking-wide">
            GET IN TOUCH
          </p>
          <ul className="flex flex-col gap-2.5 text-surface/85">
            <li>
              <a
                href="tel:+12124567890"
                className="text-secondary hover:text-surface hover:underline cursor-pointer transition-colors"
              >
                +1-212-456-7890
              </a>
            </li>
            <li>
              <a
                href="mailto:mubaseer213@gmail.com"
                className="text-secondary hover:text-surface hover:underline cursor-pointer transition-colors"
              >
                mubaseer213@gmail.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright text */}
      <div className="border-t border-secondary/30 pt-5">
        <p className="text-sm text-center text-surface/80">
          Copyright © 2026 MedicoHub - All Right Reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
