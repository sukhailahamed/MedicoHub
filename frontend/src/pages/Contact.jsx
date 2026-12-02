import React from "react";
import { assets } from "../assets/assets";

const Contact = () => {
  return (
    <div>
      <div className="text-center text-2xl pt-10 text-navy/70">
        <p>
          CONTACT <span className="text-navy font-semibold">US</span>
        </p>
      </div>
      <div className="my-10 flex flex-col justify-center md:flex-row gap-10 mb-28 text-sm">
        <img
          className="w-full md:max-w-[360px] rounded-xl border border-surface"
          src={assets.contact_image}
          alt="Contact MedicoHub"
        />
        <div className="flex flex-col justify-center items-start gap-6">
          <p className="font-semibold text-lg text-navy">OUR OFFICE</p>
          <p className="text-navy/75">
            54709 Willms Station <br />
            Suite 350, Washington, USA
          </p>
          <p className="text-navy/75">
            Tel: (415) 555‑0132 <br />
            Email:{" "}
            <a
              href="mailto:mubaseer213@gmail.com"
              className="text-primary hover:underline"
            >
              mubaseer213@gmail.com
            </a>
          </p>
          <p className="font-semibold text-lg text-navy">
            Careers at MedicoHub
          </p>
          <p className="text-navy/75">
            Learn more about our teams and job openings at MedicoHub.
          </p>
          <button
            type="button"
            className="border border-primary text-primary px-8 py-4 text-sm font-medium rounded-md hover:bg-primary hover:text-white transition-all duration-300 cursor-pointer"
          >
            Explore Jobs
          </button>
        </div>
      </div>
    </div>
  );
};

export default Contact;
