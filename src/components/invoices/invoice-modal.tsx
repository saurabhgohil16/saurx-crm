"use client";

import React, { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { InvoiceSchema, InvoiceFormValues } from "@/types/crm";
import { createInvoice } from "@/lib/actions/invoices";
import { X, FileText, Plus, Trash2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export function InvoiceModal({
  isOpen,
  onClose,
  clients,
}: {
  isOpen: boolean;
  onClose: () => void;
  clients: any[];
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(InvoiceSchema),
    defaultValues: {
      clientId: "",
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      items: [{ description: "", quantity: 1, rate: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchItems = watch("items");

  const grandTotal = (watchItems || []).reduce(
    (acc, curr) => acc + (Number(curr?.quantity) || 0) * (Number(curr?.rate) || 0),
    0
  );

  const onSubmit = async (data: InvoiceFormValues) => {
    setServerError("");
    const res = await createInvoice(data);
    if (res.success) {
      reset();
      onClose();
      router.refresh();
    } else {
      setServerError(res.error || "Failed to create service bill");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl max-md:rounded-b-none max-md:mt-auto p-4 md:p-8 shadow-2xl relative my-auto md:my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" /> Create New Service Bill
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {serverError && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Customer *
              </label>
              <select
                {...register("clientId")}
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none"
              >
                <option value="" className="bg-slate-900 text-slate-100">Select Customer</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id} className="bg-slate-900 text-slate-100">
                    {c.name} ({c.company || "Individual"})
                  </option>
                ))}
              </select>
              {errors.clientId && (
                <p className="text-xs text-red-400 mt-1">{errors.clientId.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Payment Due Date *
              </label>
              <input
                {...register("dueDate")}
                type="date"
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none"
              />
              {errors.dueDate && (
                <p className="text-xs text-red-400 mt-1">{errors.dueDate.message}</p>
              )}
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Service & Spare Parts Items *
              </label>
              <button
                type="button"
                onClick={() => append({ description: "", quantity: 1, rate: 0 })}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Spare / Service Item
              </button>
            </div>

            {fields.map((field, index) => (
              <div
                key={field.id}
                className="grid grid-cols-12 gap-2 items-center bg-slate-950/40 p-3 rounded-xl border border-slate-800/80"
              >
                <div className="col-span-6">
                  <input
                    {...register(`items.${index}.description` as const)}
                    placeholder="Item description (e.g. Relay, Gas Charging, Service)..."
                    className="w-full bg-slate-900 border border-slate-800 text-slate-100 px-3 py-1.5 rounded-lg text-xs outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <input
                    {...register(`items.${index}.quantity` as const, {
                      setValueAs: (v) => (v === "" || v === null || v === undefined || isNaN(Number(v)) ? 1 : Math.max(1, Number(v))),
                    })}
                    type="text"
                    inputMode="numeric"
                    placeholder="Qty"
                    className="w-full bg-slate-900 border border-slate-800 text-slate-100 px-2 py-1.5 rounded-lg text-xs outline-none text-center"
                  />
                </div>
                <div className="col-span-3">
                  <input
                    {...register(`items.${index}.rate` as const, {
                      setValueAs: (v) => (v === "" || v === null || v === undefined || isNaN(Number(v)) ? 0 : Math.max(0, Number(v))),
                    })}
                    type="text"
                    inputMode="decimal"
                    placeholder="Rate (₹)"
                    className="w-full bg-slate-900 border border-slate-800 text-slate-100 px-3 py-1.5 rounded-lg text-xs outline-none"
                  />
                </div>
                <div className="col-span-1 text-right">
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="p-1.5 text-slate-500 hover:text-red-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Invoice Summary */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase">Grand Total Amount</span>
            <span className="text-xl font-bold text-emerald-400">
              ₹{(grandTotal || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-emerald-600/20 transition disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              {isSubmitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Generate Service Bill"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
