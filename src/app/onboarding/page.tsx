"use client";

import React, { useState } from "react";
import { completeOnboarding } from "@/lib/actions/onboarding";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import {
  Building,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Clock,
  Zap,
  Crown,
  Award,
  QrCode,
  CreditCard,
  ShieldCheck,
} from "lucide-react";

type PlanOption = "FREE_TRIAL" | "MONTHLY" | "TWO_MONTHS" | "YEARLY";

export default function OnboardingPage() {
  const router = useRouter();
  const { update } = useSession();
  const [shopName, setShopName] = useState("");
  const [planChoice, setPlanChoice] = useState<PlanOption>("FREE_TRIAL");
  const [utrNumber, setUtrNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedAmount =
    planChoice === "MONTHLY"
      ? 300
      : planChoice === "TWO_MONTHS"
      ? 600
      : planChoice === "YEARLY"
      ? 3600
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim()) {
      setError("Please enter your Repair Shop Name");
      return;
    }

    if (planChoice !== "FREE_TRIAL" && !utrNumber.trim()) {
      setError("Please enter your 12-digit UTR / Transaction ID after making payment.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await completeOnboarding({
        shopName,
        planChoice,
        utrNumber: planChoice !== "FREE_TRIAL" ? utrNumber.trim() : undefined,
      });

      if (res?.success) {
        // Refresh NextAuth client session token (updates shopId & active status)
        await update();

        // Revalidate App Router Server Components
        router.refresh();

        // Redirect user to the dashboard
        router.push("/dashboard");
      } else {
        setError(res?.error || "Failed to complete onboarding");
      }
    } catch (err: any) {
      console.error("Onboarding error:", err);
      setError(err?.message || "An unexpected error occurred during shop creation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-2xl bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-10 backdrop-blur-xl shadow-2xl relative z-10 space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-white/95 border border-white/20 flex items-center justify-center p-2 mx-auto mb-3 shadow-lg shadow-indigo-600/20">
            <Image
              src="/logo.png"
              alt="SaurX CRM Logo"
              width={48}
              height={48}
              className="w-12 h-12 object-contain"
              priority
            />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight flex items-center justify-center gap-2">
            Welcome to SAURX CRM <Sparkles className="w-5 h-5 text-indigo-400" />
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            Set up your shop identity and select a plan to activate your isolated workspace.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Shop Name */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              1. ENTER YOUR REPAIR SHOP NAME *
            </label>
            <div className="relative">
              <Building className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Radhe Krushna Refrigeration"
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition"
              />
            </div>
          </div>

          {/* Step 2: Select Plan */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              2. SELECT YOUR SUBSCRIPTION PLAN *
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Option 1: 15-Day Free Trial */}
              <div
                onClick={() => setPlanChoice("FREE_TRIAL")}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  planChoice === "FREE_TRIAL"
                    ? "bg-blue-600/15 border-blue-500 ring-2 ring-blue-500/20"
                    : "bg-slate-950/50 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                    <Clock className="w-4 h-4" /> 15-DAY FREE TRIAL
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      planChoice === "FREE_TRIAL"
                        ? "bg-blue-600 border-blue-500 text-white"
                        : "border-slate-700"
                    }`}
                  >
                    {planChoice === "FREE_TRIAL" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </div>

                <div>
                  <span className="text-2xl font-black text-slate-100">₹0</span>
                  <span className="text-xs text-slate-400 block mt-0.5">15 Days Full Access</span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Start instantly with full customer directory, Kanban service board, and WhatsApp bill creation.
                </p>
              </div>

              {/* Option 2: 1-Month Pass */}
              <div
                onClick={() => setPlanChoice("MONTHLY")}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  planChoice === "MONTHLY"
                    ? "bg-emerald-600/15 border-emerald-500 ring-2 ring-emerald-500/20"
                    : "bg-slate-950/50 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Award className="w-4 h-4" /> 30-DAY PASS
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      planChoice === "MONTHLY"
                        ? "bg-emerald-600 border-emerald-500 text-white"
                        : "border-slate-700"
                    }`}
                  >
                    {planChoice === "MONTHLY" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </div>

                <div>
                  <span className="text-2xl font-black text-emerald-300">₹300</span>
                  <span className="text-xs text-slate-400 block mt-0.5">30 Days Monthly Pass</span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Ideal for small repair shops looking for month-to-month flexibility and service bill tracking.
                </p>
              </div>

              {/* Option 3: 60-Day Premium */}
              <div
                onClick={() => setPlanChoice("TWO_MONTHS")}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  planChoice === "TWO_MONTHS"
                    ? "bg-indigo-600/20 border-indigo-500 ring-2 ring-indigo-500/20"
                    : "bg-slate-950/50 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-400" /> 60-DAY PREMIUM
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      planChoice === "TWO_MONTHS"
                        ? "bg-indigo-600 border-indigo-500 text-white"
                        : "border-slate-700"
                    }`}
                  >
                    {planChoice === "TWO_MONTHS" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </div>

                <div>
                  <span className="text-2xl font-black text-indigo-300">₹600</span>
                  <span className="text-xs text-slate-400 block mt-0.5">60 Days Priority Pass</span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Extended 60-day plan with priority support and unlimited WhatsApp repair bills.
                </p>
              </div>

              {/* Option 4: 1-Year Enterprise */}
              <div
                onClick={() => setPlanChoice("YEARLY")}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  planChoice === "YEARLY"
                    ? "bg-purple-600/20 border-purple-500 ring-2 ring-purple-500/20"
                    : "bg-slate-950/50 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-purple-400" /> 1-YEAR ENTERPRISE
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      planChoice === "YEARLY"
                        ? "bg-purple-600 border-purple-500 text-white"
                        : "border-slate-700"
                    }`}
                  >
                    {planChoice === "YEARLY" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </div>

                <div>
                  <span className="text-2xl font-black text-purple-300">₹3,600</span>
                  <span className="text-xs text-slate-400 block mt-0.5">365 Days Full Pass</span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Complete annual access with 365 days of uninterrupted service board management.
                </p>
              </div>
            </div>
          </div>

          {/* Expanded UPI Payment Section (Visible for Paid Plans) */}
          {planChoice !== "FREE_TRIAL" && (
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in duration-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                  <QrCode className="w-5 h-5" />
                  <span>PAY VIA UPI (GPay / PhonePe / Paytm)</span>
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold">
                  Amount: ₹{selectedAmount}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* QR Code Image */}
                <div className="bg-white p-3 rounded-2xl shadow-xl border border-slate-700 shrink-0">
                  <Image
                    src="/upi-qr.jpeg"
                    alt="UPI Payment QR Code"
                    width={160}
                    height={160}
                    className="rounded-lg object-cover"
                    priority
                  />
                </div>

                {/* Payment Instructions */}
                <div className="space-y-3 text-xs text-slate-300">
                  <p className="text-slate-200 font-semibold leading-relaxed">
                    1. Scan the QR code using Google Pay, PhonePe, or Paytm.
                  </p>
                  <p className="text-slate-300 leading-relaxed">
                    2. Pay exact amount: <strong className="text-emerald-400 font-extrabold">₹{selectedAmount}</strong>.
                  </p>
                  <p className="text-slate-400 leading-relaxed">
                    3. After successful payment, copy the <strong className="text-indigo-300">12-digit UTR / Reference No.</strong> from your UPI app and paste it below.
                  </p>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 bg-slate-900 px-3 py-2 rounded-lg border border-slate-800">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Your plan will be instantly activated upon verification.</span>
                  </div>
                </div>
              </div>

              {/* UTR Input Field */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <label className="block text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-indigo-400" />
                  3. ENTER 12-DIGIT UTR / TRANSACTION ID *
                </label>
                <input
                  type="text"
                  required
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  placeholder="e.g. 423589102456"
                  maxLength={20}
                  className="w-full bg-slate-900 border border-indigo-500/40 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 text-slate-100 font-mono tracking-widest px-4 py-3 rounded-xl text-sm outline-none transition placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-500"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-6 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-sm rounded-2xl shadow-xl shadow-indigo-600/25 flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                {planChoice === "FREE_TRIAL"
                  ? "Start 15-Day Free Trial"
                  : `Submit Payment UTR & Open Dashboard`}{" "}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
