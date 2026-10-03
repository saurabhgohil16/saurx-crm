"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ClientSchema, ClientFormValues } from "@/types/crm";
import { createClient, updateClient } from "@/lib/actions/clients";
import { getCategories } from "@/lib/actions/categories";
import { CategoryManagerModal } from "@/components/categories/category-manager-modal";
import { X, AlertCircle, Settings2, Ticket, Calendar, UserCheck, Wrench } from "lucide-react";

const STAGES = [
  "New Enquiry",
  "Waiting for Parts",
  "Repaired",
  "Cancelled",
];

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  client?: any;
  categories?: any[];
}

export function ClientModal({ isOpen, onClose, client }: ClientModalProps) {
  const [serverError, setServerError] = useState("");
  const [categories, setCategories] = useState<any[]>([]);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  const isEdit = !!client;

  const loadCategoriesList = async () => {
    const res = await getCategories();
    if (res.success) {
      setCategories(res.data || []);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ClientFormValues>({
    resolver: zodResolver(ClientSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      address: "",
      category: "Refrigerator",
      value: 0,
      status: "New Enquiry",
      notes: "",
      serviceDate: "",
      referredBy: "",
      partsUsed: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      loadCategoriesList();
      reset({
        name: client?.name || "",
        email: client?.email || "",
        phone: client?.phone || "",
        company: client?.company || "",
        address: client?.address || "",
        category: client?.category || "Refrigerator",
        value: client?.value || 0,
        status: client?.status || "New Enquiry",
        notes: client?.notes || "",
        serviceDate: client?.serviceDate
          ? new Date(client.serviceDate).toISOString().split("T")[0]
          : "",
        referredBy: client?.referredBy || "",
        partsUsed: client?.partsUsed || "",
      });
    }
  }, [isOpen, client, reset]);

  const onSubmit = async (data: ClientFormValues) => {
    setServerError("");
    let res;
    if (isEdit) {
      res = await updateClient(client.id, data);
    } else {
      res = await createClient(data);
    }

    if (res.success) {
      reset();
      onClose();
    } else {
      setServerError(res.error || "Failed to save job ticket");
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
        <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl max-md:rounded-b-none max-md:mt-auto p-4 md:p-7 shadow-2xl relative my-auto md:my-6 max-h-[92vh] overflow-y-auto">
          {/* Ticket Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
                <Ticket className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  {isEdit ? `Edit Job Ticket` : "New Job Ticket"}
                  {isEdit && client?.callNumber && (
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                      Call #{client.callNumber}
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-400">Radhe Krushna Refrigeration Service Ticket</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {serverError && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Row 1: Service Date & Referred By */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" /> Service Date
                </label>
                <input
                  {...register("serviceDate")}
                  type="date"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2 rounded-xl text-sm outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-indigo-400" /> Reference By
                </label>
                <input
                  {...register("referredBy")}
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2 rounded-xl text-sm outline-none transition"
                  placeholder="e.g. Neighbor, Walk-in, Suresh Shah"
                />
              </div>
            </div>

            {/* Row 2: Customer Name & Mobile */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Customer Name *
                </label>
                <input
                  {...register("name")}
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2 rounded-xl text-sm outline-none transition"
                  placeholder="Ramesh Patel"
                />
                {errors.name && (
                  <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Mobile Number
                </label>
                <input
                  {...register("phone")}
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2 rounded-xl text-sm outline-none transition"
                  placeholder="+91 98250 12345"
                />
              </div>
            </div>

            {/* Row 3: Product (Appliance Brand/Model) & Address / Location */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Product (Appliance Brand/Model)
                </label>
                <input
                  {...register("company")}
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2 rounded-xl text-sm outline-none transition"
                  placeholder="LG Double Door 340L"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Address / Location
                </label>
                <input
                  {...register("address")}
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2 rounded-xl text-sm outline-none transition"
                  placeholder="Shanti Nagar, Anand, Gujarat"
                />
              </div>
            </div>

            {/* Row 4: Appliance Type & Amount Estimate */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Appliance Type
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsCategoryModalOpen(true)}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-0.5 cursor-pointer"
                  >
                    <Settings2 className="w-3 h-3" /> Manage
                  </button>
                </div>
                <select
                  {...register("category")}
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2 rounded-xl text-sm outline-none transition"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name} className="bg-slate-900 text-slate-100">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Amount / Repair Estimate (₹)
                </label>
                <input
                  {...register("value", {
                    setValueAs: (v) => (v === "" || v === null || v === undefined || isNaN(Number(v)) ? 0 : Number(v)),
                  })}
                  type="text"
                  inputMode="decimal"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2 rounded-xl text-sm outline-none transition"
                  placeholder="3500"
                />
                {errors.value && (
                  <p className="text-xs text-red-400 mt-1">{errors.value.message}</p>
                )}
              </div>
            </div>

            {/* Row 5: Status */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Service Status *
              </label>
              <select
                {...register("status")}
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2 rounded-xl text-sm outline-none transition"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s} className="bg-slate-900 text-slate-100">
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Parts Used */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-indigo-400" /> Parts Changed / Required
              </label>
              <textarea
                {...register("partsUsed")}
                rows={2}
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2 rounded-xl text-sm outline-none resize-none transition"
                placeholder="e.g. Compressor starter relay, R134a gas recharge, inlet valve"
              />
            </div>

            {/* Notes / Complaint Details */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Complaint Notes / Diagnostic Details
              </label>
              <textarea
                {...register("notes")}
                rows={2}
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2 rounded-xl text-sm outline-none resize-none transition"
                placeholder="Customer problem description, inspection remarks..."
              />
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition disabled:opacity-50 cursor-pointer flex items-center gap-2"
              >
                {isSubmitting ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : isEdit ? (
                  "Save Ticket Changes"
                ) : (
                  "Create Ticket"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onCategoriesUpdated={loadCategoriesList}
      />
    </>
  );
}
