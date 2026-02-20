import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { usePrescriptions } from "../contexts/PrescriptionContext.jsx";
import { api } from "../services/api";
import {
  FileText,
  Upload,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Eye,
  Plus,
  Calendar,
  UserCheck,
  X,
} from "lucide-react";
import { Pagination } from "./Pagination.jsx";

const patientHistory = [
  {
    id: "RX005",
    date: "2024-11-10",
    doctor: "Dr. Sarah Johnson",
    medicines: ["Amoxicillin 500mg"],
    status: "Completed",
  },
];

export function PrescriptionManagement() {
  const navigate = useNavigate();
  const { prescriptions, updatePrescriptionStatus } = usePrescriptions();
  const [activeTab, setActiveTab] = useState("all");
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [pageAll, setPageAll] = useState(1);
  const [rowsAll, setRowsAll] = useState(10);
  const [pageHistory, setPageHistory] = useState(1);
  const [rowsHistory, setRowsHistory] = useState(10);
  const [imageUrl, setImageUrl] = useState(null);

  useEffect(() => {
    let objectUrl = null;
    if (showViewModal && selectedPrescription?.id) {
      const fetchImage = async () => {
        try {
          const blob = await api.getBlob(`/api/prescriptions/view/${selectedPrescription.id}`);
          objectUrl = URL.createObjectURL(blob);
          setImageUrl(objectUrl);
        } catch (error) {
          console.error("Failed to fetch prescription image:", error);
          // Fallback to direct URL if blob fetch fails
          setImageUrl(`/api/prescriptions/view/${selectedPrescription.id}`);
        }
      };
      fetchImage();
    } else {
      setImageUrl(null);
    }

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [showViewModal, selectedPrescription]);

  const handleViewPrescription = (rx) => {
    setSelectedPrescription(rx);
    setShowViewModal(true);
  };

  const handleVerifyPrescription = (id) => {
    updatePrescriptionStatus(id, "Verified");
  };

  const handleRejectPrescription = (id) => {
    updatePrescriptionStatus(id, "Rejected");
  };

  const filteredPrescriptions = prescriptions.filter(rx => {
    const status = String(rx.status || 'Pending').toLowerCase();
    if (activeTab === "pending") return status === "pending";
    if (activeTab === "verified") return status === "verified";
    if (activeTab === "rejected") return status === "rejected";
    return true;
  });

  const pagedPrescriptions = filteredPrescriptions.slice(
    (pageAll - 1) * rowsAll,
    pageAll * rowsAll
  );

  return (
    <div className="p-8 bg-slate-50 min-h-screen text-slate-700 font-sans">
      <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Prescription Management</h1>
          <p className="text-slate-500 font-medium mt-1">Verify, track, and manage all incoming prescriptions.</p>
        </div>
        <button
          className="flex items-center gap-3 px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all active:scale-95 shadow-2xl shadow-blue-200 group"
          onClick={() => navigate('/prescriptions/add')}
        >
          <Plus size={20} className="group-hover:rotate-90 transition-transform" />
          Add New Prescription
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {[
          { label: "Total Recieved", val: prescriptions.length, icon: FileText, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Pending Review", val: prescriptions.filter(p => String(p.status || 'Pending').toLowerCase() === "pending").length, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Verified Today", val: prescriptions.filter(p => String(p.status).toLowerCase() === "verified").length, icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Rejected", val: prescriptions.filter(p => String(p.status).toLowerCase() === "rejected").length, icon: XCircle, color: "text-rose-600", bg: "bg-rose-50" }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5 transition-all hover:shadow-md hover:-translate-y-1">
            <div className={`p-4 ${stat.bg} ${stat.color} rounded-2xl`}>
              <stat.icon size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 leading-tight">{stat.val}</div>
              <div className="text-[0.7rem] font-bold text-slate-400 border-none uppercase tracking-widest mt-1">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl w-fit mb-8">
        {["all", "pending", "verified", "rejected", "history"].map(tab => (
          <button
            key={tab}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === tab
              ? "bg-white text-blue-600 shadow-sm"
              : "text-slate-500 hover:text-slate-900"
              }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab !== "history" && (
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden p-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">Rx ID</th>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">Patient Details</th>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">Prescribing Doctor</th>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">Date Applied</th>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">Medicines</th>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">Status</th>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {pagedPrescriptions.map(rx => (
                  <tr key={rx.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-5 font-bold text-slate-400 text-xs">{String(rx.id).substring(0, 8)}...</td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 leading-tight">{rx.patientName || "Unknown Patient"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm font-bold text-slate-600">{rx.doctorName || "Self Uploaded"}</td>
                    <td className="px-6 py-5 text-sm font-bold text-slate-500">{rx.uploadDate ? rx.uploadDate.split('T')[0] : "Recent"}</td>
                    <td className="px-6 py-5">
                      <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                        {(rx.medicines || ["Check Scan"]).map((m, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-slate-100 text-[0.65rem] font-bold text-slate-500 rounded-md truncate max-w-full">{m}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1 rounded-full text-[0.65rem] font-bold uppercase tracking-widest ${String(rx.status || 'Pending').toLowerCase() === "pending" ? "bg-amber-100 text-amber-700" :
                        String(rx.status).toLowerCase() === "verified" ? "bg-emerald-100 text-emerald-700" :
                          "bg-rose-100 text-rose-700"
                        }`}>
                        {rx.status || 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all rounded-xl"
                          onClick={() => handleViewPrescription(rx)}
                          title="View Full Details"
                        >
                          <Eye size={18} />
                        </button>
                        {String(rx.status || 'Pending').toLowerCase() === "pending" && (
                          <>
                            <button
                              className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all rounded-xl"
                              onClick={() => handleVerifyPrescription(rx.id)}
                              title="Verify"
                            >
                              <CheckCircle size={18} />
                            </button>
                            <button
                              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all rounded-xl"
                              onClick={() => handleRejectPrescription(rx.id)}
                              title="Reject"
                            >
                              <XCircle size={18} />
                            </button>
                          </>
                        )}
                        {rx.linkedBill && (
                          <span className="px-2 py-1 bg-slate-100 text-[0.6rem] font-bold text-slate-400 rounded-lg uppercase tracking-wider ml-2">{rx.linkedBill}</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 pb-4">
            <Pagination
              currentPage={pageAll}
              totalItems={filteredPrescriptions.length}
              rowsPerPage={rowsAll}
              onPageChange={setPageAll}
              onRowsPerPageChange={(rows) => {
                setRowsAll(rows);
                setPageAll(1);
              }}
            />
          </div>
        </div>
      )}

      {activeTab === "history" && (
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
          <div className="p-8 border-b border-slate-50 flex items-center gap-6 bg-slate-50/50">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
              <UserCheck size={32} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Full Prescription History</h3>
              
            </div>
          </div>

          <div className="p-2 px-6 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="px-4 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">History ID</th>
                  <th className="px-4 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">Patient Details</th>
                  <th className="px-4 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">Physician</th>
                  <th className="px-4 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">Dispensed On</th>
                  <th className="px-4 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">Medication Regimen</th>
                  <th className="px-4 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {prescriptions
                  .slice((pageHistory - 1) * rowsHistory, pageHistory * rowsHistory)
                  .map(h => (
                    <tr key={h.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-5 text-[0.65rem] font-bold text-slate-400 tracking-tighter">{String(h.id).substring(0, 8)}...</td>
                      <td className="px-4 py-5">
                        <span className="text-sm font-bold text-slate-900">{h.patientName || "Unknown"}</span>
                      </td>
                      <td className="px-4 py-5 text-sm font-bold text-slate-600">{h.doctorName || "Self Uploaded"}</td>
                      <td className="px-4 py-5 text-sm font-bold text-slate-600">{h.uploadDate ? h.uploadDate.split('T')[0] : "Recent"}</td>
                      <td className="px-4 py-5 text-sm font-medium text-slate-500">{(h.medicines || []).join(", ")}</td>
                      <td className="px-4 py-5 text-right">
                        <span className={`px-3 py-1 rounded-full text-[0.65rem] font-bold uppercase tracking-widest ${String(h.status || 'PENDING').toLowerCase() === "pending" ? "bg-amber-100 text-amber-700" :
                          String(h.status).toLowerCase() === "verified" ? "bg-emerald-100 text-emerald-700" :
                            "bg-rose-100 text-rose-700"
                          }`}>
                          {h.status || 'PENDING'}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="p-6">
            <Pagination
              currentPage={pageHistory}
              totalItems={prescriptions.length}
              rowsPerPage={rowsHistory}
              onPageChange={setPageHistory}
              onRowsPerPageChange={(rows) => {
                setRowsHistory(rows);
                setPageHistory(1);
              }}
            />
          </div>
        </div>
      )}

      {showViewModal && selectedPrescription && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-slate-50 bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
                  <FileText size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">Prescription Review</h2>
                  <p className="text-[0.65rem] font-bold text-blue-500 tracking-widest uppercase mt-0.5">{selectedPrescription.id}</p>
                </div>
              </div>
            </div>

            <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Patient Name</span>
                  <div className="text-base font-bold text-slate-900">{selectedPrescription.patientName || "Unknown Patient"}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Prescribing Physician</span>
                  <div className="text-base font-bold text-slate-900">{selectedPrescription.doctorName || "Self Uploaded"}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Filing Date</span>
                  <div className="text-base font-bold text-slate-900">{selectedPrescription.uploadDate ? selectedPrescription.uploadDate.split('T')[0] : "Recent"}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Verification Status</span>
                  <div>
                    <span className={`px-3 py-1 rounded-full text-[0.65rem] font-bold uppercase tracking-widest ${String(selectedPrescription.status || 'Pending').toLowerCase() === "pending" ? "bg-amber-100 text-amber-700" :
                      String(selectedPrescription.status).toLowerCase() === "verified" ? "bg-emerald-100 text-emerald-700" :
                        "bg-rose-100 text-rose-700"
                      }`}>
                      {selectedPrescription.status || 'Pending'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Medication Details</span>
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-2">
                  {(selectedPrescription.medicines || []).map((m, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-sm font-bold text-slate-700">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                      {m}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Digital Prescription Attachment</span>
                <div className="bg-slate-50 rounded-3xl p-4 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 shadow-inner overflow-hidden min-h-[300px]">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt="Prescription Scan"
                      className="max-w-full h-auto rounded-2xl shadow-lg"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://placehold.co/600x400?text=Prescription+Scan+Unavailable';
                      }}
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-4 text-slate-300">
                      <FileText size={64} />
                      <div className="text-sm font-bold uppercase tracking-widest">
                        {selectedPrescription.id ? 'Loading Scan...' : 'No Image Attached'}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-8 bg-slate-50/50 border-t border-slate-50 flex gap-4">
              <button
                className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-xl shadow-slate-200"
                onClick={() => imageUrl && window.open(imageUrl, '_blank')}
                disabled={!imageUrl}
              >
                <Eye size={20} /> Preview Scan
              </button>
              <button
                className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 transition-all duration-200 hover:scale-105 active:scale-95 shadow-xl"
                onClick={() => setShowViewModal(false)}
              >
                <X size={20} />
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}