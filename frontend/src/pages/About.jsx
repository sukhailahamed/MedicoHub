import React from "react";
import { assets } from "../assets/assets";

const WHY_CHOOSE_ITEMS = [
  {
    title: "Efficiency:",
    description:
      "Streamlined appointment scheduling that fits into your busy lifestyle.",
  },
  {
    title: "Convenience:",
    description:
      "Access to a network of trusted healthcare professionals in your area.",
  },
  {
    title: "Personalization:",
    description:
      "Tailored recommendations and reminders to help you stay on top of your health.",
  },
];

const About = () => {
  return (
    <div>
      <div className="text-center text-2xl pt-10 text-navy/70">
        <p>
          ABOUT <span className="text-navy font-semibold">US</span>
        </p>
      </div>
      <div className="my-10 flex flex-col md:flex-row gap-12">
        <img
          className="w-full md:max-w-[360px] rounded-xl border border-surface"
          src={assets.about_image}
          alt="About MedicoHub"
        />
        <div className="flex flex-col justify-center gap-6 md:w-2/4 text-sm text-navy/80">
          <p>
            Welcome to MedicoHub, your trusted partner in managing your
            healthcare needs conveniently and efficiently. At MedicoHub, we
            understand the challenges individuals face when it comes to
            scheduling doctor appointments and managing their health records.
          </p>
          <p>
            MedicoHub is committed to excellence in healthcare technology. We
            continuously strive to enhance our platform, integrating the latest
            advancements to improve user experience and deliver superior
            service. Whether you're booking your first appointment or managing
            ongoing care, MedicoHub is here to support you every step of the
            way.
          </p>
          <b className="text-navy text-base">Our Vision</b>
          <p>
            Our vision at MedicoHub is to create a seamless healthcare
            experience for every user. We aim to bridge the gap between patients
            and healthcare providers, making it easier for you to access the
            care you need, when you need it.
          </p>
        </div>
      </div>
      <div className="text-xl my-4 text-navy/80">
        <p>
          WHY <span className="text-navy font-semibold">CHOOSE US</span>
        </p>
      </div>
      <div className="flex flex-col md:flex-row mb-20">
        {WHY_CHOOSE_ITEMS.map((item) => (
          <div
            key={item.title}
            className="group border border-surface bg-surface/15 px-10 md:px-16 py-8 sm:py-16 flex flex-col gap-5 text-[15px] hover:bg-primary hover:text-white active:bg-primary active:text-white focus:bg-primary focus:text-white transition-all duration-300 text-navy/80 cursor-pointer"
          >
            <b className="text-navy group-hover:text-white">{item.title}</b>
            <p>{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default About;
