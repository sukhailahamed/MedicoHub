import React, { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import api from "../api/axios";

const StatusBadge = ({ isBlocked }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
      isBlocked
        ? "bg-red-100 text-red-700 border border-red-200"
        : "bg-emerald-100 text-emerald-700 border border-emerald-200"
    }`}
  >
    <span
      className={`w-1.5 h-1.5 rounded-full ${
        isBlocked ? "bg-red-600" : "bg-emerald-600"
      }`}
    />
    {isBlocked ? "Blocked" : "Active"}
  </span>
);

const AdminDashboard = () => {
  const { token, role, logout, loadDoctors } = useContext(AppContext);
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [selectedDetail, setSelectedDetail] = useState(null);

  const loadData = useCallback(async () => {
    if (!token || role !== "admin") return;
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [patientsRes, doctorsRes] = await Promise.all([
        api.get("/admin/patients", { headers }),
        api.get("/admin/doctors", { headers }),
      ]);
      if (patientsRes.data.success) setPatients(patientsRes.data.patients);
      if (doctorsRes.data.success) setDoctors(doctorsRes.data.doctors);
    } catch (e) {
      if (e.response?.status === 401 || e.response?.status === 403) {
        toast.error(e.response?.data?.message || "Admin session expired");
        logout();
        navigate("/login");
      } else {
        toast.error(e.response?.data?.message || "Failed to load admin data");
      }
    } finally {
      setLoading(false);
    }
  }, [token, role, logout, navigate]);

  useEffect(() => {
    if (!token || role !== "admin") {
      navigate("/login", { replace: true });
      return;
    }
    loadData();
  }, [token, role, navigate, loadData]);

  const toggleBlockStatus = async (type, record) => {
    const nextBlocked = !record.isBlocked;
    const endpoint =
      type === "patient"
        ? `/admin/patients/${record._id}/status`
        : `/admin/doctors/${record._id}/status`;

    setBusyId(record._id);
    try {
      const { data } = await api.patch(
        endpoint,
        { isBlocked: nextBlocked },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success(data.message);
        if (type === "patient") {
          setPatients((prev) =>
            prev.map((p) =>
              p._id === record._id ? { ...p, isBlocked: nextBlocked } : p
            )
          );
        } else {
          setDoctors((prev) =>
            prev.map((d) =>
              d._id === record._id ? { ...d, isBlocked: nextBlocked } : d
            )
          );
          await loadDoctors();
        }
        if (selectedDetail?.record?._id === record._id) {
          setSelectedDetail((prev) =>
            prev
              ? { ...prev, record: { ...prev.record, isBlocked: nextBlocked } }
              : null
          );
        }
      } else {
        toast.error(data.message);
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to update status");
    } finally {
      setBusyId("");
    }
  };

  if (!token || role !== "admin") return null;

  const blockedCount =
    patients.filter((p) => p.isBlocked).length +
    doctors.filter((d) => d.isBlocked).length;

  return (
    <div className="py-6 space-y-10 text-navy">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-surface pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-navy">
            MedicoHub Admin Dashboard
          </h1>
          <p className="text-sm text-navy/75 mt-1">
            Manage registered patients, doctors, and account statuses.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="self-start sm:self-auto border border-primary text-primary hover:bg-primary hover:text-white px-5 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer"
        >
          Logout
        </button>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-surface bg-surface/20 rounded-xl p-5">
          <p className="text-xs uppercase tracking-wide text-primary font-semibold">
            Registered Patients
          </p>
          <p className="text-3xl font-bold text-navy mt-1">{patients.length}</p>
        </div>
        <div className="border border-surface bg-surface/20 rounded-xl p-5">
          <p className="text-xs uppercase tracking-wide text-primary font-semibold">
            Registered Doctors
          </p>
          <p className="text-3xl font-bold text-navy mt-1">{doctors.length}</p>
        </div>
        <div className="border border-surface bg-surface/20 rounded-xl p-5">
          <p className="text-xs uppercase tracking-wide text-primary font-semibold">
            Blocked Accounts
          </p>
          <p className="text-3xl font-bold text-navy mt-1">{blockedCount}</p>
        </div>
      </div>

      {loading ? (
        <p className="text-navy/75 py-8">Loading registered accounts…</p>
      ) : (
        <>
          {/* Registered Patients List */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-navy">
                Registered Patients ({patients.length})
              </h2>
            </div>

            {patients.length === 0 ? (
              <p className="text-sm text-navy/70 border border-surface rounded-xl p-6">
                No registered patients found.
              </p>
            ) : (
              <div className="overflow-x-auto border border-surface rounded-xl bg-white shadow-xs">
                <table className="w-full text-sm text-left">
                  <thead className="bg-surface/35 text-navy font-semibold border-b border-surface">
                    <tr>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Age</th>
                      <th className="py-3 px-4">Gender</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface/70">
                    {patients.map((patient) => (
                      <tr
                        key={patient._id}
                        className="hover:bg-surface/15 transition-colors"
                      >
                        <td className="py-3 px-4 font-medium text-navy">
                          {patient.name}
                        </td>
                        <td className="py-3 px-4">
                          {patient.age ?? "N/A"}
                        </td>
                        <td className="py-3 px-4">
                          {patient.gender || "Not Selected"}
                        </td>
                        <td className="py-3 px-4 text-primary">
                          {patient.email}
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge isBlocked={patient.isBlocked} />
                        </td>
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedDetail({
                                type: "patient",
                                record: patient,
                              })
                            }
                            className="px-3 py-1.5 rounded-md border border-secondary text-navy hover:bg-surface/40 text-xs font-medium cursor-pointer transition-colors"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            disabled={busyId === patient._id}
                            onClick={() =>
                              toggleBlockStatus("patient", patient)
                            }
                            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors disabled:opacity-50 ${
                              patient.isBlocked
                                ? "bg-primary text-white hover:bg-navy"
                                : "border border-red-300 text-red-600 hover:bg-red-600 hover:text-white"
                            }`}
                          >
                            {patient.isBlocked ? "Unblock" : "Block"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Registered Doctors List */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-navy">
                Registered Doctors ({doctors.length})
              </h2>
            </div>

            {doctors.length === 0 ? (
              <p className="text-sm text-navy/70 border border-surface rounded-xl p-6">
                No registered doctors found.
              </p>
            ) : (
              <div className="overflow-x-auto border border-surface rounded-xl bg-white shadow-xs">
                <table className="w-full text-sm text-left">
                  <thead className="bg-surface/35 text-navy font-semibold border-b border-surface">
                    <tr>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Age</th>
                      <th className="py-3 px-4">Specialist</th>
                      <th className="py-3 px-4">Experience</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface/70">
                    {doctors.map((doc) => (
                      <tr
                        key={doc._id}
                        className="hover:bg-surface/15 transition-colors"
                      >
                        <td className="py-3 px-4 font-medium text-navy">
                          {doc.name}
                        </td>
                        <td className="py-3 px-4">{doc.age ?? "N/A"}</td>
                        <td className="py-3 px-4">{doc.speciality}</td>
                        <td className="py-3 px-4">{doc.experience}</td>
                        <td className="py-3 px-4 text-primary">{doc.email}</td>
                        <td className="py-3 px-4">
                          <StatusBadge isBlocked={doc.isBlocked} />
                        </td>
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedDetail({ type: "doctor", record: doc })
                            }
                            className="px-3 py-1.5 rounded-md border border-secondary text-navy hover:bg-surface/40 text-xs font-medium cursor-pointer transition-colors"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            disabled={busyId === doc._id}
                            onClick={() => toggleBlockStatus("doctor", doc)}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors disabled:opacity-50 ${
                              doc.isBlocked
                                ? "bg-primary text-white hover:bg-navy"
                                : "border border-red-300 text-red-600 hover:bg-red-600 hover:text-white"
                            }`}
                          >
                            {doc.isBlocked ? "Unblock" : "Block"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {/* Account Detail Modal */}
      {selectedDetail && (
        <div className="fixed inset-0 z-30 bg-navy/40 flex items-center justify-center p-4">
          <div className="bg-white border border-surface rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between border-b border-surface pb-3">
              <div>
                <p className="text-xs uppercase font-semibold text-primary">
                  {selectedDetail.type === "patient"
                    ? "Patient Details"
                    : "Doctor Details"}
                </p>
                <h3 className="text-xl font-semibold text-navy">
                  {selectedDetail.record.name}
                </h3>
              </div>
              <StatusBadge isBlocked={selectedDetail.record.isBlocked} />
            </div>

            <div className="space-y-2 text-sm text-navy/85">
              <p>
                <span className="font-semibold text-navy">Email:</span>{" "}
                {selectedDetail.record.email}
              </p>
              <p>
                <span className="font-semibold text-navy">Age:</span>{" "}
                {selectedDetail.record.age ?? "N/A"}
              </p>
              {selectedDetail.type === "patient" ? (
                <>
                  <p>
                    <span className="font-semibold text-navy">Gender:</span>{" "}
                    {selectedDetail.record.gender || "Not Selected"}
                  </p>
                  <p>
                    <span className="font-semibold text-navy">Phone:</span>{" "}
                    {selectedDetail.record.phone || "N/A"}
                  </p>
                  <p>
                    <span className="font-semibold text-navy">Birthday:</span>{" "}
                    {selectedDetail.record.dob || "Not Selected"}
                  </p>
                  <p>
                    <span className="font-semibold text-navy">Address:</span>{" "}
                    {[
                      selectedDetail.record.address?.line1,
                      selectedDetail.record.address?.line2,
                    ]
                      .filter(Boolean)
                      .join(", ") || "N/A"}
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <span className="font-semibold text-navy">Specialist:</span>{" "}
                    {selectedDetail.record.speciality}
                  </p>
                  <p>
                    <span className="font-semibold text-navy">Experience:</span>{" "}
                    {selectedDetail.record.experience}
                  </p>
                  <p>
                    <span className="font-semibold text-navy">Degree:</span>{" "}
                    {selectedDetail.record.degree || "MBBS"}
                  </p>
                  <p>
                    <span className="font-semibold text-navy">Fees:</span> $
                    {selectedDetail.record.fees ?? 50}
                  </p>
                </>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-surface">
              <button
                type="button"
                disabled={busyId === selectedDetail.record._id}
                onClick={() =>
                  toggleBlockStatus(
                    selectedDetail.type,
                    selectedDetail.record
                  )
                }
                className={`px-4 py-2 rounded-md text-sm font-medium cursor-pointer transition-colors ${
                  selectedDetail.record.isBlocked
                    ? "bg-primary text-white hover:bg-navy"
                    : "bg-red-600 text-white hover:bg-red-700"
                }`}
              >
                {selectedDetail.record.isBlocked
                  ? "Unblock Account"
                  : "Block Account"}
              </button>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="px-4 py-2 rounded-md border border-surface text-navy hover:bg-surface/35 text-sm font-medium cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
