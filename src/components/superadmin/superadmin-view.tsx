"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  toggleUserActive,
  extendPlanDays,
  createShopByAdmin,
  deleteUser,
  updatePaymentStatus,
  updateShopSubscription,
} from "@/lib/actions/admin";
import { useRouter } from "next/navigation";
import {
  Building,
  CheckCircle2,
  XCircle,
  Zap,
  Search,
  Trash2,
  PlusCircle,
  Calendar,
  DollarSign,
  Plus,
  X,
  CreditCard,
  Copy,
  Check,
  Clock,
  Ban,
  Edit3,
} from "lucide-react";

export function SuperAdminView({
  initialUsers,
  initialMetrics,
}: {
  initialUsers: any[];
  initialMetrics?: {
    shopsCount: number;
    clientsCount: number;
    invoicesCount: number;
    revenue: number;
  };
}) {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [copiedUtr, setCopiedUtr] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Shop Form State
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [shopName, setShopName] = useState("");
  const [planChoice, setPlanChoice] = useState<"FREE_TRIAL" | "MONTHLY" | "TWO_MONTHS" | "YEARLY">("MONTHLY");
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");

  // Edit Subscription & Dates Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedShopUser, setSelectedShopUser] = useState<any>(null);
  const [editStartsDate, setEditStartsDate] = useState("");
  const [editExpiresDate, setEditExpiresDate] = useState("");
  const [editPlanType, setEditPlanType] = useState("FREE_TRIAL");
  const [editPaymentStatus, setEditPaymentStatus] = useState("VERIFIED");
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");

  const toInputDateFormat = (dateStr?: string | Date | null) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "";
    return date.toISOString().split("T")[0];
  };

  const openEditModal = (u: any) => {
    setSelectedShopUser(u);
    const shop = u.shop;
    const starts = shop?.subscriptionStarts || u.createdAt;
    const expires = u.planExpiry || shop?.planExpiry || shop?.subscriptionExpires;

    setEditStartsDate(toInputDateFormat(starts));
    setEditExpiresDate(toInputDateFormat(expires));
    setEditPlanType(shop?.subscriptionPlan || u.planType || shop?.planType || "FREE_TRIAL");
    setEditPaymentStatus(shop?.paymentStatus || "VERIFIED");
    setEditError("");
    setEditModalOpen(true);
  };

  const handleSaveSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShopUser?.shop?.id && !selectedShopUser?.shopId) {
      setEditError("No shop linked to this account.");
      return;
    }

    const targetShopId = selectedShopUser.shop?.id || selectedShopUser.shopId;
    if (!editStartsDate || !editExpiresDate) {
      setEditError("Please select both Starting Date and Expiry Date.");
      return;
    }

    setEditLoading(true);
    setEditError("");

    try {
      const res = await updateShopSubscription({
        shopId: targetShopId,
        subscriptionStarts: editStartsDate,
        subscriptionExpires: editExpiresDate,
        planType: editPlanType,
        subscriptionStatus: editPaymentStatus,
      });

      if (res.success) {
        setUsers((prev) =>
          prev.map((u) => {
            if (u.id === selectedShopUser.id || u.shopId === targetShopId || u.shop?.id === targetShopId) {
              const updatedStarts = new Date(editStartsDate).toISOString();
              const updatedExpires = new Date(editExpiresDate).toISOString();
              return {
                ...u,
                planType: editPlanType,
                planExpiry: updatedExpires,
                isActive: editPaymentStatus === "VERIFIED",
                shop: u.shop
                  ? {
                      ...u.shop,
                      subscriptionStarts: updatedStarts,
                      subscriptionExpires: updatedExpires,
                      planExpiry: updatedExpires,
                      subscriptionPlan: editPlanType,
                      planType: editPlanType,
                      paymentStatus: editPaymentStatus,
                    }
                  : u.shop,
              };
            }
            return u;
          })
        );
        setEditModalOpen(false);
        router.refresh();
      } else {
        setEditError(res.error || "Failed to update shop dates.");
      }
    } catch (err: any) {
      setEditError(err?.message || "An error occurred while saving dates.");
    } finally {
      setEditLoading(false);
    }
  };

  const handleToggleActive = async (userId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isActive: newStatus } : u))
    );
    await toggleUserActive(userId, newStatus);
    router.refresh();
  };

  const handleUpdatePayment = async (
    shopId: string,
    status: "VERIFIED" | "PENDING" | "REJECTED"
  ) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.shopId === shopId || u.shop?.id === shopId) {
          return {
            ...u,
            isActive: status === "VERIFIED",
            shop: u.shop ? { ...u.shop, paymentStatus: status } : u.shop,
          };
        }
        return u;
      })
    );

    await updatePaymentStatus(shopId, status);
    router.refresh();
  };

  const handleExtendPlan = async (userId: string, days: number = 30) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const currentExpiry =
            u.planExpiry && new Date(u.planExpiry) > new Date()
              ? new Date(u.planExpiry)
              : new Date();
          const newExpiry = new Date(currentExpiry.getTime() + days * 24 * 60 * 60 * 1000).toISOString();
          return {
            ...u,
            planType: "PREMIUM",
            planExpiry: newExpiry,
            isActive: true,
            shop: u.shop ? { ...u.shop, planType: "PREMIUM", planExpiry: newExpiry, paymentStatus: "VERIFIED" } : u.shop,
          };
        }
        return u;
      })
    );

    await extendPlanDays(userId, days);
    router.refresh();
  };

  const handleCreateShopSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerEmail.trim() || !shopName.trim()) {
      setModalError("Please provide owner email and shop name.");
      return;
    }

    setModalLoading(true);
    setModalError("");

    try {
      const res = await createShopByAdmin({
        ownerName,
        ownerEmail,
        ownerPassword,
        shopName,
        planChoice,
      });

      if (res.success) {
        setIsModalOpen(false);
        setOwnerName("");
        setOwnerEmail("");
        setOwnerPassword("");
        setShopName("");
        router.refresh();
      } else {
        setModalError(res.error || "Failed to create shop.");
      }
    } catch {
      setModalError("An unexpected error occurred.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (confirm("Are you sure you want to permanently delete this user account and shop data?")) {
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      await deleteUser(userId);
      router.refresh();
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUtr(text);
    setTimeout(() => setCopiedUtr(null), 2000);
  };

  const formatDate = (dateStr?: string | Date | null) => {
    if (!dateStr) return "Not Assigned";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "Invalid Date";
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.shop?.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.shop?.utrNumber?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Super Admin Control Panel Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/95 p-1 ring-2 ring-purple-500/40 shadow-md shadow-purple-600/20 shrink-0">
                <Image
                  src="/logo.png"
                  alt="SaurX CRM Logo"
                  width={32}
                  height={32}
                  className="w-8 h-8 object-contain"
                  priority
                />
              </span>
              SaurX Control Panel
            </h1>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/30">
              Super Admin Portal
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1 flex flex-wrap items-center gap-2">
            <span>SaurX Multi-Tenant SaaS Engine</span>
            <span className="text-slate-600">•</span>
            <span className="font-semibold text-purple-300">Administrator: Saurabh Gohil</span>
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by shop, email, or UTR..."
              className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 text-slate-100 pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none transition"
            />
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="py-2.5 px-4 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-purple-600/20 transition flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Provision New Shop
          </button>
        </div>
      </div>

      {/* Platform Overview Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs">
          <span className="text-slate-500 uppercase font-semibold block text-[10px]">Total Platform Users</span>
          <span className="text-2xl font-bold text-slate-100 block mt-1">{users.length}</span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs">
          <span className="text-slate-500 uppercase font-semibold block text-[10px]">Active Approved Shops</span>
          <span className="text-2xl font-bold text-emerald-400 block mt-1">
            {initialMetrics?.shopsCount || users.filter((u) => u.isActive && u.shopId).length}
          </span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs">
          <span className="text-slate-500 uppercase font-semibold block text-[10px]">Pending UTR Approvals</span>
          <span className="text-2xl font-bold text-amber-400 block mt-1">
            {users.filter((u) => u.shop?.paymentStatus === "PENDING" && u.shop?.utrNumber).length}
          </span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs">
          <span className="text-slate-500 uppercase font-semibold block text-[10px]">Billed Revenue</span>
          <span className="text-2xl font-bold text-indigo-400 block mt-1 flex items-center gap-0.5">
            <DollarSign className="w-5 h-5 text-indigo-400" />
            {(initialMetrics?.revenue || 0).toLocaleString("en-IN")}
          </span>
        </div>
      </div>

      {/* Super Admin User & Shop Management Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-slate-800/80 bg-slate-950/40 flex justify-between items-center">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Building className="w-4 h-4 text-purple-400" /> Registered Shop Accounts, UPI UTR & Subscriptions
          </span>
          <span className="text-xs text-slate-500 font-mono">Showing {filteredUsers.length} accounts</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300 min-w-[900px]">
            <thead className="bg-slate-950/80 uppercase font-semibold text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-4 px-5">Shop Owner & Email</th>
                <th className="py-4 px-5">Repair Shop Name</th>
                <th className="py-4 px-5">Plan</th>
                <th className="py-4 px-5">UPI 12-Digit UTR ID</th>
                <th className="py-4 px-5">Payment Status</th>
                <th className="py-4 px-5">Starting Date</th>
                <th className="py-4 px-5">Expiry Date</th>
                <th className="py-4 px-5 text-right">Super Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredUsers.map((u) => {
                const shop = u.shop;
                const startingDate = shop?.subscriptionStarts || u.createdAt;
                const planExpiry = u.planExpiry || shop?.planExpiry || shop?.subscriptionExpires;
                const isExpired =
                  u.role !== "SUPERADMIN" &&
                  (!planExpiry || new Date() > new Date(planExpiry));

                const shopName = shop?.name || (u.shopId ? "Active Shop" : "No Shop Provisioned");
                const utr = shop?.utrNumber;
                const paymentStatus = shop?.paymentStatus || (u.role === "SUPERADMIN" ? "VERIFIED" : "PENDING");
                const planType = shop?.subscriptionPlan || u.planType || shop?.planType || "FREE_TRIAL";

                return (
                  <tr key={u.id} className="hover:bg-slate-800/30 transition">
                    {/* User Name & Email */}
                    <td className="py-4 px-5">
                      <div className="font-bold text-slate-100 text-sm">{u.name || "Unnamed Owner"}</div>
                      <div className="text-slate-400 font-mono text-xs">{u.email}</div>
                    </td>

                    {/* Shop Name */}
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2 font-semibold text-slate-200">
                        <Building className="w-4 h-4 text-indigo-400 shrink-0" />
                        <span>{shopName}</span>
                      </div>
                    </td>

                    {/* Plan Type */}
                    <td className="py-4 px-5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] border ${
                          planType === "YEARLY"
                            ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
                            : planType === "TWO_MONTHS" || planType === "PREMIUM"
                            ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
                            : planType === "MONTHLY"
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                            : "bg-blue-500/20 text-blue-300 border-blue-500/40"
                        }`}
                      >
                        {planType}
                      </span>
                    </td>

                    {/* UTR Number */}
                    <td className="py-4 px-5">
                      {utr ? (
                        <div className="flex items-center gap-1.5 font-mono text-indigo-300 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 max-w-fit">
                          <CreditCard className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          <span className="font-bold tracking-wider">{utr}</span>
                          <button
                            onClick={() => copyToClipboard(utr)}
                            className="p-1 hover:text-white transition text-slate-400"
                            title="Copy UTR Number"
                          >
                            {copiedUtr === utr ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-500 italic text-[11px]">No UTR (Trial)</span>
                      )}
                    </td>

                    {/* Payment Status Badge */}
                    <td className="py-4 px-5">
                      {paymentStatus === "VERIFIED" ? (
                        <span className="px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> VERIFIED
                        </span>
                      ) : paymentStatus === "REJECTED" ? (
                        <span className="px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] bg-red-500/10 text-red-400 border border-red-500/30 inline-flex items-center gap-1">
                          <Ban className="w-3 h-3" /> REJECTED
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 animate-pulse" /> PENDING
                        </span>
                      )}
                    </td>

                    {/* Starting Date */}
                    <td className="py-4 px-5 font-mono text-slate-300">
                      {u.role === "SUPERADMIN" ? (
                        <span className="text-slate-500 italic text-[11px]">-</span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-purple-400" />
                          <span className="text-slate-200">
                            {formatDate(startingDate)}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Expiry Date */}
                    <td className="py-4 px-5 font-mono text-slate-300">
                      {u.role === "SUPERADMIN" ? (
                        <span className="text-emerald-400 font-bold">System Owner</span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span className={isExpired ? "text-red-400 font-bold" : "text-slate-200"}>
                            {formatDate(planExpiry)} {isExpired && "(Expired)"}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Action Buttons */}
                    <td className="py-4 px-5 text-right">
                      {u.role === "SUPERADMIN" ? (
                        <span className="text-slate-500 italic text-[11px]">System Owner</span>
                      ) : (
                        <div className="flex items-center justify-end gap-2 flex-wrap">
                          {/* Edit Subscription Dates & Plan */}
                          {shop?.id && (
                            <button
                              onClick={() => openEditModal(u)}
                              className="py-1.5 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl font-semibold transition text-xs cursor-pointer flex items-center gap-1 shadow-sm"
                              title="Edit Starting Date & Expiry Date"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-purple-400" />
                              Edit Dates
                            </button>
                          )}
                          {/* Payment Approval Actions */}
                          {shop?.id && paymentStatus !== "VERIFIED" && (
                            <button
                              onClick={() => handleUpdatePayment(shop.id, "VERIFIED")}
                              className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition text-xs flex items-center gap-1 cursor-pointer shadow-sm"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approve UTR
                            </button>
                          )}

                          {shop?.id && paymentStatus === "PENDING" && (
                            <button
                              onClick={() => handleUpdatePayment(shop.id, "REJECTED")}
                              className="py-1.5 px-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 rounded-xl font-semibold transition text-xs cursor-pointer"
                            >
                              Reject
                            </button>
                          )}

                          {/* Toggle Access */}
                          <button
                            onClick={() => handleToggleActive(u.id, u.isActive)}
                            className={`py-1.5 px-3 rounded-xl font-semibold transition text-xs border cursor-pointer ${
                              u.isActive
                                ? "bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20"
                                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
                            }`}
                          >
                            {u.isActive ? "Lock Access" : "Grant Access"}
                          </button>

                          {/* Extend Plan by 30 Days */}
                          <button
                            onClick={() => handleExtendPlan(u.id, 30)}
                            className="py-1.5 px-2.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 rounded-xl font-semibold transition text-xs cursor-pointer flex items-center gap-1 shadow-sm"
                            title="Extend Plan Expiry by 30 Days"
                          >
                            <PlusCircle className="w-3.5 h-3.5 text-indigo-400" />
                            +30d
                          </button>

                          {/* Extend Plan by 1 Year */}
                          <button
                            onClick={() => handleExtendPlan(u.id, 365)}
                            className="py-1.5 px-2.5 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 rounded-xl font-semibold transition text-xs cursor-pointer flex items-center gap-1 shadow-sm"
                            title="Grant 1-Year Enterprise Plan (365 Days)"
                          >
                            <Zap className="w-3.5 h-3.5 text-purple-400" />
                            +1Y
                          </button>

                          {/* Delete Account */}
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1.5 rounded-xl text-slate-500 hover:text-red-400 hover:bg-slate-800 transition cursor-pointer"
                            title="Delete User Account & Shop"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision New Shop Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Building className="w-5 h-5 text-purple-400" /> Provision New Shop Account
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateShopSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Shop Name *</label>
                <input
                  type="text"
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="e.g. Surat Cooling Care"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 text-slate-100 px-3.5 py-2.5 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Owner Email Address *</label>
                <input
                  type="email"
                  required
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="owner@repairshop.com"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 text-slate-100 px-3.5 py-2.5 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Owner Full Name</label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Owner Name"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 text-slate-100 px-3.5 py-2.5 rounded-xl outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Password (Optional)</label>
                  <input
                    type="password"
                    value={ownerPassword}
                    onChange={(e) => setOwnerPassword(e.target.value)}
                    placeholder="Default: SaurXPass123"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 text-slate-100 px-3.5 py-2.5 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Subscription Plan *</label>
                <select
                  value={planChoice}
                  onChange={(e) => setPlanChoice(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 text-slate-100 px-3.5 py-2.5 rounded-xl outline-none"
                >
                  <option value="FREE_TRIAL">15-Day Free Trial (₹0)</option>
                  <option value="MONTHLY">30-Day Pass (₹300)</option>
                  <option value="TWO_MONTHS">60-Day Premium Pass (₹600)</option>
                  <option value="YEARLY">1-Year Enterprise Pass (₹3600)</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="py-2 px-4 bg-slate-800 text-slate-300 rounded-xl font-semibold hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="py-2 px-5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition flex items-center gap-2 disabled:opacity-50"
                >
                  {modalLoading ? "Provisioning..." : "Provision Shop"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Shop Dates / Subscription Modal */}
      {editModalOpen && selectedShopUser && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-purple-400" /> Manage Subscription Dates
                </h2>
                <p className="text-xs text-slate-400 mt-0.5 font-medium">
                  Shop: <span className="text-purple-300 font-semibold">{selectedShopUser.shop?.name || "Repair Shop"}</span> ({selectedShopUser.email})
                </p>
              </div>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                {editError}
              </div>
            )}

            <form onSubmit={handleSaveSubscription} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Starting Date *</label>
                  <input
                    type="date"
                    required
                    value={editStartsDate}
                    onChange={(e) => setEditStartsDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 text-slate-100 px-3.5 py-2.5 rounded-xl outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={editExpiresDate}
                    onChange={(e) => setEditExpiresDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 text-slate-100 px-3.5 py-2.5 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Subscription Plan</label>
                <select
                  value={editPlanType}
                  onChange={(e) => setEditPlanType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 text-slate-100 px-3.5 py-2.5 rounded-xl outline-none"
                >
                  <option value="FREE_TRIAL">FREE_TRIAL (15 Days)</option>
                  <option value="MONTHLY">MONTHLY (30 Days)</option>
                  <option value="TWO_MONTHS">TWO_MONTHS (60 Days)</option>
                  <option value="YEARLY">YEARLY (365 Days)</option>
                  <option value="PREMIUM">PREMIUM</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Payment Status</label>
                <select
                  value={editPaymentStatus}
                  onChange={(e) => setEditPaymentStatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 text-slate-100 px-3.5 py-2.5 rounded-xl outline-none"
                >
                  <option value="VERIFIED">VERIFIED (Active Access)</option>
                  <option value="PENDING">PENDING (Approval Required)</option>
                  <option value="REJECTED">REJECTED (Access Blocked)</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="py-2 px-4 bg-slate-800 text-slate-300 rounded-xl font-semibold hover:bg-slate-700 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="py-2 px-5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {editLoading ? "Saving..." : "Save Subscription Dates"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
