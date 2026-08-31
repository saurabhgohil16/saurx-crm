"use client";

import React from "react";
import Link from "next/link";
import { generateInvoicePDF } from "@/lib/pdf-generator";
import { openDirectCustomerWhatsAppBill } from "@/lib/whatsapp-utils";
import {
  ArrowLeft,
  Calendar,
  UserCheck,
  Wrench,
  Phone,
  MapPin,
  Building,
  FileText,
  Download,
  MessageCircle,
  Receipt,
} from "lucide-react";

const STAGE_COLORS: Record<string, string> = {
  "New Enquiry": "bg-blue-500/10 text-blue-400 border-blue-500/30",
  "Waiting for Parts": "bg-purple-500/10 text-purple-400 border-purple-500/30",
  Repaired: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  Cancelled: "bg-red-500/10 text-red-400 border-red-500/30",
};

interface CustomerHistoryViewProps {
  client: any;
  companyProfile?: any;
}

export function CustomerHistoryView({ client, companyProfile }: CustomerHistoryViewProps) {
  const stageStyle =
    STAGE_COLORS[client.status] || "bg-slate-800 text-slate-300 border-slate-700";

  const handleDownloadPDF = async (invoice: any) => {
    let rawItems: any[] = [];
    try {
      rawItems = typeof invoice.items === "string" ? JSON.parse(invoice.items) : invoice.items || [];
    } catch {
      rawItems = [{ description: "Appliance Service & Repair Charge", quantity: 1, rate: invoice.amount, amount: invoice.amount }];
    }

    const items = rawItems.map((item) => {
      const qty = Number(item.quantity) || 1;
      const rate = Number(item.rate) || 0;
      return {
        description: item.description || "Service Item",
        quantity: qty,
        rate,
        amount: Number(item.amount ?? qty * rate) || 0,
      };
    });

    const pdfData = {
      invoiceNumber: invoice.invoiceNumber,
      serviceDate: client.serviceDate
        ? new Date(client.serviceDate).toLocaleDateString("en-IN")
        : new Date(invoice.createdAt).toLocaleDateString("en-IN"),
      clientName: client.name || "Customer",
      clientCompany: client.company || null,
      clientEmail: client.email || "",
      items,
      totalAmount: invoice.amount,
      companyProfile,
    };

    await generateInvoicePDF(pdfData);
  };

  const handleShareWhatsApp = (invoice: any) => {
    openDirectCustomerWhatsAppBill(
      {
        name: client.name || "Customer",
        phone: client.phone || "",
        category: client.category,
        serviceDate: client.serviceDate,
      },
      { invoiceNumber: invoice.invoiceNumber, amount: invoice.amount, status: invoice.status }
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header Controls */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <Link
          href="/dashboard/clients"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Customer Directory
        </Link>
        <span className="text-xs font-mono text-slate-500">
          Customer ID: {client.id}
        </span>
      </div>

      {/* 1. Customer Master Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row justify-between gap-6 border-b border-slate-800 pb-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center font-black text-indigo-400 text-lg shrink-0">
              #{client.callNumber || "—"}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-extrabold text-slate-100">{client.name}</h1>
                <span className={`px-3 py-0.5 rounded-full text-xs font-bold border ${stageStyle}`}>
                  {client.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                <Building className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>{client.company || "Appliance Repair Client"}</span>
              </p>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 sm:w-64 shrink-0 flex flex-col justify-between space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">
              Repair Estimate
            </span>
            <span className="text-2xl font-black text-emerald-400">
              ₹{(client.value || 0).toLocaleString("en-IN")}
            </span>
            <div className="pt-2 border-t border-slate-900 flex justify-between text-xs text-slate-400">
              <span>Appliance:</span>
              <span className="font-semibold text-slate-200">{client.category || "General"}</span>
            </div>
          </div>
        </div>

        {/* Detailed Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
            <span className="text-slate-500 uppercase text-[10px] font-bold block flex items-center gap-1">
              <Phone className="w-3 h-3 text-emerald-400" /> Phone Number
            </span>
            <span className="text-slate-200 font-medium block">{client.phone || "Not Provided"}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
            <span className="text-slate-500 uppercase text-[10px] font-bold block flex items-center gap-1">
              <MapPin className="w-3 h-3 text-amber-400" /> Address / Location
            </span>
            <span className="text-slate-200 font-medium block truncate" title={client.address}>
              {client.address || "Not Provided"}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
            <span className="text-slate-500 uppercase text-[10px] font-bold block flex items-center gap-1">
              <Calendar className="w-3 h-3 text-indigo-400" /> Service Date
            </span>
            <span className="text-slate-200 font-medium block">
              {client.serviceDate
                ? new Date(client.serviceDate).toLocaleDateString("en-IN")
                : "Not Scheduled"}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
            <span className="text-slate-500 uppercase text-[10px] font-bold block flex items-center gap-1">
              <UserCheck className="w-3 h-3 text-purple-400" /> Reference By
            </span>
            <span className="text-slate-200 font-medium block truncate">
              {client.referredBy || "Direct"}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Service History Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
          <Wrench className="w-5 h-5 text-indigo-400" /> Service & Repair History
        </h2>

        <div className="space-y-4">
          {/* Ticket Record Card */}
          <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-900 pb-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-400 text-xs font-black border border-indigo-500/30">
                  Call #{client.callNumber || "1"}
                </span>
                <span className="text-xs font-bold text-slate-200">
                  {client.company || "Appliance Service"}
                </span>
              </div>
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                Service Date:{" "}
                <span className="font-semibold text-slate-200">
                  {client.serviceDate
                    ? new Date(client.serviceDate).toLocaleDateString("en-IN")
                    : new Date(client.createdAt).toLocaleDateString("en-IN")}
                </span>
              </span>
            </div>

            {/* Parts Used */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-indigo-400 block flex items-center gap-1">
                  <Wrench className="w-3 h-3" /> Parts Replaced / Changed
                </span>
                <p className="text-slate-200 leading-relaxed font-medium">
                  {client.partsUsed || "No specific parts logged yet."}
                </p>
              </div>

              {/* Diagnostic Notes */}
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-amber-400 block flex items-center gap-1">
                  <FileText className="w-3 h-3" /> Diagnostic Notes & Remarks
                </span>
                <p className="text-slate-300 leading-relaxed">
                  {client.notes || "No additional remarks logged."}
                </p>
              </div>
            </div>

            {/* Associated Tasks */}
            {client.tasks && client.tasks.length > 0 && (
              <div className="pt-2">
                <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider mb-2">
                  Service Follow-up Tasks ({client.tasks.length})
                </span>
                <div className="space-y-2">
                  {client.tasks.map((task: any) => (
                    <div
                      key={task.id}
                      className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            task.isCompleted ? "bg-emerald-400" : "bg-amber-400"
                          }`}
                        />
                        <span
                          className={`font-semibold ${
                            task.isCompleted ? "text-slate-400 line-through" : "text-slate-200"
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono">
                        Due: {new Date(task.dueDate).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Bills & Payment History */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-400" /> Past Bills & Payment History
          </h2>
          <Link
            href="/dashboard/invoices"
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition"
          >
            + Create New Bill
          </Link>
        </div>

        {client.invoices && client.invoices.length > 0 ? (
          <div className="space-y-3">
            {client.invoices.map((inv: any) => (
              <div
                key={inv.id}
                className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition hover:border-slate-700"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-400 font-mono">
                      {inv.invoiceNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        inv.status === "PAID"
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 flex items-center gap-2">
                    <span>
                      Service Date:{" "}
                      {client.serviceDate
                        ? new Date(client.serviceDate).toLocaleDateString("en-IN")
                        : new Date(inv.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <span className="text-base font-extrabold text-slate-100">
                    ₹{(inv.amount || 0).toLocaleString("en-IN")}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDownloadPDF(inv)}
                      className="py-1.5 px-3 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                      title="Download PDF"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>

                    <button
                      onClick={() => handleShareWhatsApp(inv)}
                      className="py-1.5 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                      title="Send Bill via WhatsApp"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-400" /> WhatsApp
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-slate-950/40 border border-slate-800 text-center text-slate-500 text-xs space-y-2">
            <Receipt className="w-8 h-8 mx-auto text-slate-600" />
            <p>No past bills generated for this customer yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
