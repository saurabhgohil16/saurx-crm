"use client";

import React from "react";
import { signOut, useSession } from "next-auth/react";
import Image from "next/image";
import { MessageCircle, LogOut, Lock } from "lucide-react";

export default function AccountLockedPage() {
  const { data: session } = useSession();

  const userEmail = session?.user?.email || "Your Account";
  const planType = (session?.user as any)?.planType || "NONE";
  const planExpiry = (session?.user as any)?.planExpiry
    ? new Date((session?.user as any).planExpiry).toLocaleDateString("en-IN")
    : "Expired";

  const adminWhatsAppNumber = "919106913074";
  const whatsappMessage = encodeURIComponent(
    `Hello Radhe Krushna Admin, my CRM account (${userEmail}) is locked or awaiting subscription approval. Please renew/approve my plan.`
  );
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${adminWhatsAppNumber}&text=${whatsappMessage}`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800/80 rounded-3xl p-8 shadow-2xl backdrop-blur-md relative z-10 space-y-6 text-center">
        {/* Brand Header */}
        <div className="flex items-center justify-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-xl bg-white/95 border border-white/20 flex items-center justify-center p-1 shadow-md shadow-indigo-600/20 shrink-0">
            <Image
              src="/logo.png"
              alt="SaurX CRM Logo"
              width={28}
              height={28}
              className="w-7 h-7 object-contain"
              priority
            />
          </div>
          <span className="text-sm font-bold text-slate-200 tracking-tight">
            Radhe Krushna CRM
          </span>
        </div>

        {/* Lock Icon Badge */}
        <div className="w-20 h-20 rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mx-auto shadow-inner relative">
          <Lock className="w-10 h-10" />
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px] font-bold">
            !
          </div>
        </div>

        {/* Title & Status Info */}
        <div className="space-y-2">
          <h1 className="text-xl font-extrabold text-slate-100 tracking-tight">
            Account Awaiting Approval or Expired
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
            Your subscription has expired or is awaiting approval. Please contact the administrator via WhatsApp to renew your plan.
          </p>
        </div>

        {/* Account Details Box */}
        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 text-left text-xs space-y-2 font-mono">
          <div className="flex justify-between items-center text-slate-400">
            <span>Account Email:</span>
            <span className="font-semibold text-slate-200 truncate max-w-[180px]">{userEmail}</span>
          </div>
          <div className="flex justify-between items-center text-slate-400">
            <span>Current Plan:</span>
            <span className="font-bold text-amber-400 uppercase">{planType}</span>
          </div>
          <div className="flex justify-between items-center text-slate-400">
            <span>Expiry Date:</span>
            <span className="font-semibold text-red-400">{planExpiry}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 fill-white/20" /> Contact Administrator via WhatsApp
          </a>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/80 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out / Switch Account
          </button>
        </div>
      </div>
    </div>
  );
}
