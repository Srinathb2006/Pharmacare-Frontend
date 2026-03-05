import React, { useState, useEffect } from "react";
import { Pill, Lock, Sparkles, ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { notifySuccess, notifyError } from "../../utils/notification.jsx";

const resetPasswordSchema = yup.object({
  newPassword: yup
    .string()
    .required("New password is required")
    .min(8, "Password must be at least 8 characters")
    .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
    .matches(/[0-9]/, "Password must contain at least one number"),
  confirmPassword: yup
    .string()
    .required("Please confirm your password")
    .oneOf([yup.ref('newPassword')], "Passwords must match"),
});

export function ResetPassword() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [tokenValid, setTokenValid] = useState(true);
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const token = new URLSearchParams(location.search).get("token");

  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2000);
    }
  }, [token, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(resetPasswordSchema),
  });

  if (!tokenValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Invalid Reset Link</h2>
          <p className="text-slate-600 mb-6">The reset link is missing or expired. Redirecting to login...</p>
        </div>
      </div>
    );
  }

  const onSubmit = async (data) => {
    setLoading(true);

    try {
      await resetPassword(token, data.newPassword);
      notifySuccess("Password reset successfully. Redirecting to login...");
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);
    } catch (error) {
      notifyError(error.message || "Failed to reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 relative overflow-hidden p-6 font-sans">
      
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10rem] right-[-10rem] w-[30rem] h-[30rem] bg-emerald-200/40 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-[-10rem] left-[-10rem] w-[30rem] h-[30rem] bg-teal-200/40 rounded-full blur-[100px] animate-pulse duration-1000" />
      </div>

      <div className="absolute top-8 left-8 flex items-center gap-4 z-10">
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-2.5 rounded-2xl shadow-xl shadow-emerald-200">
          <Pill className="w-6 h-6 text-white" />
        </div>
        <div className="flex flex-col">
          <h1 className="font-bold text-lg tracking-tight text-gray-900 leading-none">PharmaCare</h1>
          <p className="text-[0.65rem] font-bold text-emerald-600 uppercase tracking-widest mt-1">Health Systems</p>
        </div>
      </div>

      <div className="absolute top-24 left-8 z-10">
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-white/70 hover:shadow-md transition-all duration-200 font-bold text-sm hover:scale-105 active:scale-95"
          onClick={() => navigate("/login")}
          type="button"
        >
          <ArrowLeft size={18} />
          <span>Back to Login</span>
        </button>
      </div>

      <div className="w-full max-w-md bg-white/80 backdrop-blur-2xl p-10 rounded-[3rem] border border-white shadow-2xl shadow-emerald-900/5 relative z-10">
        <div className="text-center mb-10">
          <div className="bg-emerald-50 p-4 rounded-[2rem] mb-6 mx-auto w-fit relative group">
            <div className="absolute inset-0 bg-emerald-200 blur-2xl opacity-0 group-hover:opacity-40 transition-opacity" />
            <Sparkles className="w-8 h-8 text-emerald-600 relative z-10" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">Set New Password</h2>
          <p className="text-slate-500 font-medium">
            Create a secure password to regain access to your account.
          </p>
        </div>

        <div className="mb-6 bg-blue-50/70 border border-blue-200/60 rounded-2xl px-5 py-4 flex items-start gap-3">
          <span className="text-xl mt-0.5">🔒</span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-blue-900 leading-relaxed">
              For security reasons, use a strong password with at least 8 characters.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="newPassword" className="text-sm font-bold text-slate-700 ml-1">
              New Password
            </label>
            <div className="relative group">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-emerald-500 transition-all duration-200 group-focus-within:scale-110" />
              <input
                id="newPassword"
                type={showPassword ? "text" : "password"}
                className={`w-full h-14 pl-14 pr-14 bg-slate-50 border rounded-2xl text-base font-medium transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white hover:border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed ${errors.newPassword ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : "border-slate-200"
                  }`}
                placeholder="Enter new password"
                {...register("newPassword")}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                tabIndex="-1"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.newPassword && (
              <p className="text-red-500 text-xs font-semibold ml-1 mt-1">{errors.newPassword.message}</p>
            )}
            <p className="text-[0.75rem] text-slate-500 ml-1 mt-2">
              At least 8 characters, 1 uppercase letter, and 1 number
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="text-sm font-bold text-slate-700 ml-1">
              Confirm Password
            </label>
            <div className="relative group">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-emerald-500 transition-all duration-200 group-focus-within:scale-110" />
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                className={`w-full h-14 pl-14 pr-14 bg-slate-50 border rounded-2xl text-base font-medium transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white hover:border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed ${errors.confirmPassword ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : "border-slate-200"
                  }`}
                placeholder="Confirm your password"
                {...register("confirmPassword")}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                tabIndex="-1"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs font-semibold ml-1 mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full h-16 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-emerald-600 hover:to-emerald-500 text-white rounded-2xl font-bold text-lg shadow-xl shadow-emerald-900/10 hover:shadow-2xl hover:shadow-emerald-500/20 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-3 group"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Resetting...</span>
              </>
            ) : (
              <>
                Reset Password & Login
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
