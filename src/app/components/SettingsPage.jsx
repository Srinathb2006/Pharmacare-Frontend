import React, { useState, useEffect } from "react";
import { Settings, Bell, Shield, CheckCircle, Clock, Trash2, Key } from "lucide-react";
import { toast } from "sonner";
import { settingsService, passwordService } from "../services/api";
import { useAuth } from "../contexts/AuthContext";

export function SettingsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("general");
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    lowStockEnabled: true,
    expiryEnabled: true,
    orderEnabled: true,
    dailyEnabled: false,
    lowStockLimit: 50,
    expiryWarningDays: 90
  });

  const [passwordRequests, setPasswordRequests] = useState([]);

  useEffect(() => {
    fetchSettings();
    if (user?.role === 'admin') {
      fetchPasswordRequests();
    }
  }, [user]);

  const fetchSettings = async () => {
    try {
      const data = await settingsService.get();
      if (data) setSettings(data);
    } catch (error) {
      console.error("Failed to fetch settings:", error);
    }
  };

  const fetchPasswordRequests = async () => {
    try {
      const data = await passwordService.getPending();
      setPasswordRequests(data || []);
    } catch (error) {
      console.error("Failed to fetch password requests:", error);
    }
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      await settingsService.update(settings);
      toast.success("Notification settings updated");
    } catch (error) {
      toast.error("Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  const handleApproveReset = async (email) => {
    try {
      await passwordService.approve(email);
      toast.success(`Password reset approved for ${email}`);
      fetchPasswordRequests();
    } catch (error) {
      toast.error("Failed to approve reset");
    }
  };

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-slate-50 via-slate-50 to-slate-100/50 min-h-screen text-slate-700 font-sans flex flex-col gap-6 md:gap-10">
      <div className="bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100/80 shadow-xl">
        <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-none">System Settings</h1>
        <p className="text-slate-500 font-medium mt-3 uppercase tracking-widest text-[0.65rem] leading-none">Global Preferences & Settings</p>
      </div>

      <div className="flex items-center gap-1.5 md:gap-2 p-1 md:p-1.5 bg-slate-200/50 rounded-2xl w-full sm:w-fit overflow-x-auto scrollbar-hide shadow-sm">
        <button
          className={`flex-1 sm:flex-none px-4 md:px-8 py-2.5 md:py-3 rounded-xl text-[0.65rem] font-black uppercase tracking-widest transition-all duration-200 ${tab === "general"
            ? "bg-white text-emerald-600 shadow-md scale-105"
            : "text-slate-500 hover:text-slate-900"
            }`}
          onClick={() => setTab("general")}
        >
          General
        </button>
        <button
          className={`flex-1 sm:flex-none px-4 md:px-8 py-2.5 md:py-3 rounded-xl text-[0.65rem] font-black uppercase tracking-widest transition-all duration-200 ${tab === "notifications"
            ? "bg-white text-emerald-600 shadow-md scale-105"
            : "text-slate-500 hover:text-slate-900"
            }`}
          onClick={() => setTab("notifications")}
        >
          Notifications
        </button>
        {user?.role === 'admin' && (
          <button
            className={`flex-1 sm:flex-none px-4 md:px-8 py-2.5 md:py-3 rounded-xl text-[0.65rem] font-black uppercase tracking-widest transition-all duration-200 ${tab === "resets"
              ? "bg-white text-rose-600 shadow-md scale-105"
              : "text-slate-500 hover:text-slate-900"
              }`}
            onClick={() => setTab("resets")}
          >
            Reset Requests
          </button>
        )}
      </div>

      {tab === "general" && (
        <div className="bg-white p-6 md:p-12 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/40 animate-in fade-in duration-500">
          <div className="flex items-center gap-6 mb-12 pb-10 border-b border-slate-50">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-50">
              <Settings size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">General Settings</h2>
              <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Configure System Preferences</p>
            </div>
          </div>

          <div className="space-y-8 md:space-y-10">
            <div className="space-y-3">
              <label className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest ml-1">Pharmacy Name</label>
              <input
                className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                defaultValue="PharmaCare"
              />
            </div>

            <div className="space-y-3">
              <label className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest ml-1">Pharmacy Address</label>
              <input
                className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                defaultValue="123 Medical Street, Health City, Sector 7"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Number</label>
                <input
                  className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                  defaultValue="+91 9876543210"
                />
              </div>
              <div className="space-y-3">
                <label className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                <input
                  type="email"
                  className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                  defaultValue="Pharmacare@gmail.com"
                />
              </div>
            </div>

            <button
              className="px-10 py-5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-2xl font-black text-sm shadow-xl shadow-emerald-200 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600 active:scale-95 tracking-wide"
              onClick={() => toast.success("General settings saved locally")}
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {tab === "notifications" && (
        <div className="bg-white p-6 md:p-12 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/40 animate-in fade-in duration-500">
          <div className="flex items-center gap-6 mb-12 pb-10 border-b border-slate-50">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-50">
              <Bell size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Notification Settings</h2>
              <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Alert Settings</p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { key: "lowStockEnabled", label: "Low Stock Alerts", desc: "Get notified when inventory stock is low" },
                { key: "expiryEnabled", label: "Expiry Alerts", desc: "Get notified when medicine is about to expire" },
                { key: "orderEnabled", label: "Order Alerts", desc: "Get notified for procurement orders" },
                { key: "dailyEnabled", label: "Daily Alerts", desc: "Get notified for daily summaries" },
              ].map((item, index) => (
                <div 
                  key={index} 
                  className="flex items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-3xl group hover:border-emerald-200 hover:bg-emerald-50/30 transition-all duration-200"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 tracking-wide">{item.label}</div>
                    <p className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest mt-1 group-hover:text-emerald-600 transition-colors duration-200">{item.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={settings[item.key]}
                      onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
              ))}
            </div>

            <div className="h-px bg-slate-100 my-8" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest ml-1">Low Stock Limit</label>
                <input
                  type="number"
                  className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                  value={settings.lowStockLimit}
                  onChange={(e) => setSettings({ ...settings, lowStockLimit: parseInt(e.target.value) || 0 })}
                />
              </div>

              <div className="space-y-3">
                <label className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest ml-1">Expiry Warning period (Days)</label>
                <input
                  type="number"
                  className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                  value={settings.expiryWarningDays}
                  onChange={(e) => setSettings({ ...settings, expiryWarningDays: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <button
              disabled={loading}
              className="px-10 py-5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-2xl font-black text-sm shadow-xl shadow-emerald-200 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600 active:scale-95 tracking-wide disabled:opacity-50"
              onClick={handleSaveSettings}
            >
              {loading ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </div>
      )}

      {tab === "resets" && user?.role === 'admin' && (
        <div className="bg-white p-6 md:p-12 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/40 animate-in fade-in duration-500">
          <div className="flex items-center gap-6 mb-12 pb-10 border-b border-slate-50">
            <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center shadow-lg shadow-rose-50">
              <Key size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Password Reset Requests</h2>
              <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Approve staff password resets</p>
            </div>
          </div>

          {passwordRequests.length === 0 ? (
            <div className="py-20 text-center">
              <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock size={40} />
              </div>
              <h3 className="text-xl font-bold text-slate-400">No pending requests</h3>
              <p className="text-xs font-bold text-slate-300 uppercase tracking-widest mt-2">All staff accounts are currently secure</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {passwordRequests.map((req) => (
                <div key={req.id} className="flex items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-3xl hover:border-rose-200 transition-all">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm">
                      <Clock size={24} />
                    </div>
                    <div>
                      <div className="text-base font-black text-slate-900">{req.email}</div>
                      <p className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                        Requested: {new Date(req.requestedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleApproveReset(req.email)}
                    className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold text-[0.7rem] uppercase tracking-widest hover:bg-emerald-700 transition-all active:scale-95 shadow-lg shadow-emerald-200"
                  >
                    <CheckCircle size={14} />
                    Approve Reset
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

