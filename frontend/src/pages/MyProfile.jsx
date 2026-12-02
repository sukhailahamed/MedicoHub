import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import api from "../api/axios";

const emptyForm = () => ({
  name: "",
  image: assets.profile_pic,
  email: "",
  phone: "",
  address: { line1: "", line2: "" },
  gender: "Not Selected",
  dob: "Not Selected",
});

const MyProfile = () => {
  const { token, role, userData, loadUserData } = useContext(AppContext);
  const navigate = useNavigate();
  const [isEdit, setIsEdit] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!token || (role && role !== "patient")) {
      navigate("/login", { replace: true });
      return;
    }
    if (userData) {
      setForm({
        name: userData.name || "",
        image: userData.image || assets.profile_pic,
        email: userData.email || "",
        phone: userData.phone || "",
        address: {
          line1: userData.address?.line1 || "",
          line2: userData.address?.line2 || "",
        },
        gender: userData.gender || "Not Selected",
        dob: userData.dob || "Not Selected",
      });
    }
  }, [token, role, userData, navigate]);

  const saveProfile = async () => {
    try {
      const { data } = await api.put(
        "/user/update-profile",
        {
          name: form.name,
          phone: form.phone,
          address: form.address,
          gender: form.gender,
          dob: form.dob,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success(data.message || "Saved");
        await loadUserData();
        setIsEdit(false);
      } else toast.error(data.message);
    } catch (e) {
      toast.error(e.response?.data?.message || "Save failed");
    }
  };

  if (!token || (role && role !== "patient")) return null;

  return (
    <div className="max-w-lg flex flex-col gap-2 text-sm text-navy">
      <img
        className="w-36 rounded-xl object-cover border-2 border-secondary bg-surface/30"
        src={form.image}
        alt="User profile"
      />
      {isEdit ? (
        <input
          className="bg-surface/25 border border-secondary rounded px-2 py-1 text-3xl font-medium max-w-60 mt-4 text-navy focus:outline-none focus:border-primary"
          type="text"
          value={form.name}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, name: e.target.value }))
          }
        />
      ) : (
        <p className="font-semibold text-3xl text-navy mt-4">{form.name}</p>
      )}

      <hr className="hr-gray" />
      <div>
        <p className="text-primary font-semibold underline mt-3">
          CONTACT INFORMATION
        </p>
        <div className="grid grid-cols-[1fr_3fr] gap-y-2.5 mt-3 text-navy">
          <p className="font-medium">Email Id:</p>
          <p className="text-primary">{form.email}</p>
          <p className="font-medium">Phone:</p>
          {isEdit ? (
            <input
              className="bg-surface/25 border border-secondary rounded px-2 py-0.5 max-w-52 focus:outline-none focus:border-primary"
              type="text"
              value={form.phone}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, phone: e.target.value }))
              }
            />
          ) : (
            <p className="text-primary">{form.phone}</p>
          )}
          <p className="font-medium">Address:</p>
          {isEdit ? (
            <p className="flex flex-col gap-1">
              <input
                className="bg-surface/25 border border-secondary rounded px-2 py-0.5 focus:outline-none focus:border-primary"
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    address: { ...prev.address, line1: e.target.value },
                  }))
                }
                value={form.address.line1}
                type="text"
              />
              <input
                className="bg-surface/25 border border-secondary rounded px-2 py-0.5 focus:outline-none focus:border-primary"
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    address: { ...prev.address, line2: e.target.value },
                  }))
                }
                value={form.address.line2}
                type="text"
              />
            </p>
          ) : (
            <p className="text-navy/75">
              {form.address.line1}
              <br />
              {form.address.line2}
            </p>
          )}
        </div>
      </div>
      <div>
        <p className="text-primary font-semibold underline mt-3">
          BASIC INFORMATION
        </p>
        <div className="grid grid-cols-[1fr_3fr] gap-y-2.5 mt-3 text-navy">
          <p className="font-medium">Gender:</p>
          {isEdit ? (
            <select
              className="max-w-28 bg-surface/25 border border-secondary rounded px-2 py-0.5 focus:outline-none focus:border-primary"
              onChange={(e) =>
                setForm((prev) => ({ ...prev, gender: e.target.value }))
              }
              value={form.gender}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Not Selected">Not Selected</option>
            </select>
          ) : (
            <p className="text-navy/75">{form.gender}</p>
          )}
          <p className="font-medium">Birthday:</p>
          {isEdit ? (
            <input
              className="max-w-32 bg-surface/25 border border-secondary rounded px-2 py-0.5 focus:outline-none focus:border-primary"
              type="date"
              onChange={(e) =>
                setForm((prev) => ({ ...prev, dob: e.target.value }))
              }
              value={form.dob === "Not Selected" ? "" : form.dob}
            />
          ) : (
            <p className="text-navy/75">{form.dob}</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        {isEdit ? (
          <button
            type="button"
            className="border border-primary bg-primary text-white px-8 py-2 rounded-full hover:bg-navy hover:border-navy transition-all duration-300 cursor-pointer"
            onClick={saveProfile}
          >
            Save information
          </button>
        ) : (
          <button
            type="button"
            className="border border-primary text-primary px-8 py-2 rounded-full hover:bg-primary hover:text-white transition-all duration-300 cursor-pointer"
            onClick={() => setIsEdit(true)}
          >
            Edit
          </button>
        )}
      </div>
    </div>
  );
};

export default MyProfile;
