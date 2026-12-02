import React, { useContext } from "react";
import Header from "../components/Header";
import SpecialityMenu from "../components/SpecialityMenu";
import TopDoctors from "../components/TopDoctors";
import Banner from "../components/Banner";
import { AppContext } from "../context/AppContext";

const Home = () => {
  const { doctorsFromApi } = useContext(AppContext);

  return (
    <div>
      {doctorsFromApi === false && (
        <p className="text-center text-navy bg-surface/50 border border-secondary py-2.5 px-3 rounded-lg text-sm mb-4">
          Demo mode: API unreachable — showing sample doctors. Run MongoDB + backend
          for login, booking, and profile.
        </p>
      )}
      <Header />
      <SpecialityMenu />
      <TopDoctors />
      <Banner />
    </div>
  );
};

export default Home;
