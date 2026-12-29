"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  LayoutDashboard,
  Users,
  Kanban,
  FileText,
  Building2,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Store,
} from "lucide-react";
import { clsx } from "clsx";

const shopNavItems = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Customers", href: "/dashboard/clients", icon: Users },
  { name: "Service Board", href: "/dashboard/pipeline", icon: Kanban },
  { name: "Service Bills", href: "/dashboard/invoices", icon: FileText },
  { name: "Shop Profile", href: "/dashboard/profile", icon: Building2 },
];

const superAdminNavItems = [
  { name: "Super Admin Portal", href: "/superadmin", icon: ShieldCheck },
  { name: "Shop Management", href: "/superadmin", icon: Building2 },
  { name: "Platform Dashboard", href: "/dashboard", icon: Store },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isSuperAdminRoute = pathname.startsWith("/superadmin");
  const isSuperAdminUser = session?.user?.role === "SUPERADMIN";

  const adminName = isSuperAdminRoute ? "Saurabh Gohil" : (session?.user?.name || "CRM Owner");
  const adminEmail = isSuperAdminRoute ? "saurabhgohil7777@gmail.com" : (session?.user?.email || "");

  return (
    <>
      {/* Mobile Right-Side Toggle Button (< 768px) */}
      <div className="md:hidden fixed top-4 right-4 z-50">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Navigation Menu"
          className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-200 shadow-xl backdrop-blur-md hover:border-indigo-500/50 transition-all duration-300 focus:outline-none cursor-pointer flex items-center justify-center"
        >
          <div className="relative w-5 h-5 flex items-center justify-center">
            <X
              className={clsx(
                "w-5 h-5 absolute transition-all duration-300 transform",
                mobileOpen
                  ? "opacity-100 rotate-0 scale-100"
                  : "opacity-0 -rotate-90 scale-75"
              )}
            />
            <Menu
              className={clsx(
                "w-5 h-5 absolute transition-all duration-300 transform",
                mobileOpen
                  ? "opacity-0 rotate-90 scale-75"
                  : "opacity-100 rotate-0 scale-100"
              )}
            />
          </div>
        </button>
      </div>

      {/* Backdrop for Mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="md:hidden fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 transition-opacity duration-300"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={clsx(
          "fixed top-0 bottom-0 z-40 w-64 bg-slate-900 border-slate-800 flex flex-col transition-transform duration-300 ease-in-out shadow-2xl",
          "md:left-0 md:right-auto md:border-r md:translate-x-0",
          "max-md:right-0 max-md:border-l",
          mobileOpen ? "max-md:translate-x-0" : "max-md:translate-x-full"
        )}
      >
        {/* Brand Header */}
        <div className="h-20 px-6 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-white/95 p-1 shrink-0 shadow-md ${
              isSuperAdminRoute
                ? "ring-2 ring-purple-500/50 shadow-purple-600/20"
                : "ring-1 ring-white/20 shadow-indigo-600/20"
            }`}>
              <Image
                src="/logo.png"
                alt="SaurX CRM Logo"
                width={32}
                height={32}
                className="w-8 h-8 object-contain"
                priority
              />
            </div>
            <div className="overflow-hidden">
              {isSuperAdminRoute ? (
                <>
                  <span className="text-sm font-extrabold text-slate-100 tracking-tight block truncate">
                    SaurX Control Panel
                  </span>
                  <span className="text-[10px] uppercase font-bold text-purple-400 tracking-wider block">
                    Admin: Saurabh Gohil
                  </span>
                </>
              ) : (
                <>
                  <span className="text-sm font-bold text-slate-100 tracking-tight block truncate max-w-[140px]" title={session?.user?.shopName || "SAURX CRM"}>
                    {session?.user?.shopName || (isSuperAdminUser ? "SAURX Super Admin" : "SAURX CRM")}
                  </span>
                  <span className="text-[10px] uppercase font-semibold text-indigo-400 tracking-wider block">
                    Appliance Repair CRM
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Close button inside mobile menu */}
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {/* In Super Admin Portal: Show ONLY Super Admin Navigation */}
          {isSuperAdminRoute ? (
            <>
              <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-purple-400">
                SaurX Platform Controls
              </div>
              {superAdminNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.href === "/superadmin" ? pathname === "/superadmin" : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={clsx(
                      "flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 group",
                      isActive
                        ? "bg-purple-600/20 text-purple-300 border border-purple-500/40 shadow-sm font-semibold"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                    )}
                  >
                    <Icon className={clsx("w-5 h-5 transition-colors", isActive ? "text-purple-400" : "text-slate-400 group-hover:text-slate-200")} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </>
          ) : (
            /* In Shop Dashboard: Show Shop Features (Overview, Customers, Service Board, Bills, Profile) */
            <>
              {isSuperAdminUser && (
                <Link
                  href="/superadmin"
                  onClick={() => setMobileOpen(false)}
                  className={clsx(
                    "flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 mb-2 border",
                    pathname.startsWith("/superadmin")
                      ? "bg-purple-600/20 text-purple-300 border-purple-500/40 shadow-sm"
                      : "bg-purple-950/40 text-purple-400 border-purple-800/60 hover:bg-purple-900/40"
                  )}
                >
                  <ShieldCheck className="w-5 h-5 text-purple-400 shrink-0" />
                  <span>Super Admin Portal</span>
                </Link>
              )}

              {shopNavItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={clsx(
                      "flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 group",
                      isActive
                        ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30 shadow-sm"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                    )}
                  >
                    <Icon
                      className={clsx(
                        "w-5 h-5 transition-colors",
                        isActive ? "text-indigo-400" : "text-slate-400 group-hover:text-slate-200"
                      )}
                    />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </>
          )}
        </nav>

        {/* Footer Admin User & Sign Out */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-900/60">
          <div className="flex items-center justify-between mb-3 px-2">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-purple-950/80 border border-purple-800/60 flex items-center justify-center text-purple-300 font-bold text-xs">
                {adminName ? adminName.charAt(0) : "S"}
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-slate-200 truncate">
                  {adminName}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {adminEmail}
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-slate-800/80 hover:bg-red-500/10 text-slate-400 hover:text-red-400 border border-slate-700/60 hover:border-red-500/30 rounded-xl text-xs font-medium transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>

          {/* SaurX Branding Watermark */}
          <div className="mt-3 pt-2 border-t border-slate-800/50 space-y-1 text-center">
            <div className="flex items-center justify-center gap-1.5">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-white/95 p-[1px] shrink-0">
                <Image
                  src="/logo.png"
                  alt="SaurX Logo"
                  width={14}
                  height={14}
                  className="w-3.5 h-3.5 object-contain"
                />
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Powered by <span className="font-bold text-indigo-400 tracking-wide">SaurX</span>
              </span>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500">
              <span>Built by Saurabh Gohil</span>
              <span className="text-slate-700" aria-hidden="true">•</span>
              <a
                href="https://portfolio-saurabh-1410.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-indigo-400 transition-colors font-medium whitespace-nowrap"
              >
                My Portfolio ↗
              </a>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
