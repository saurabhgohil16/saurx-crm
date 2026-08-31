"use client";

import React, { useState } from "react";
import Link from "next/link";
import { generateInvoicePDF } from "@/lib/pdf-generator";
import { openDirectCustomerWhatsAppBill } from "@/lib/whatsapp-utils";
import { InvoiceEditModal } from "@/components/invoices/invoice-edit-modal";
import {
  ArrowLeft,
  Download,
  MessageCircle,
  Building,
  Phone,
  MapPin,
  Tag,
  Pencil,
} from "lucide-react";

interface InvoicePreviewProps {
  invoice: any;
  companyProfile?: any;
}

export function InvoicePreview({ invoice, companyProfile }: InvoicePreviewProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const client = invoice.client || {};

  let rawItems: any[] = [];
  try {
    rawItems = typeof invoice.items === "string" ? JSON.parse(invoice.items) : invoice.items || [];
  } catch {
    rawItems = [
      {
        description: "Appliance Service & Repair Charge",
        quantity: 1,
        rate: invoice.amount,
        amount: invoice.amount,
      },
    ];
  }

  const items = rawItems.map((item) => {
    const qty = Number(item.quantity) || 1;
    const rate = Number(item.rate) || 0;
    const amount = Number(item.amount ?? qty * rate) || 0;
    return {
      description: item.description || "Service Item",
      quantity: qty,
      rate,
      amount,
    };
  });

  const serviceDateFormatted = client.serviceDate
    ? new Date(client.serviceDate).toLocaleDateString("en-IN")
    : new Date(invoice.createdAt).toLocaleDateString("en-IN");

  const pdfData = {
    invoiceNumber: invoice.invoiceNumber,
    serviceDate: serviceDateFormatted,
    clientName: client.name || "Customer",
    clientCompany: client.company || null,
    clientEmail: client.email || "",
    items,
    totalAmount: invoice.amount,
    companyProfile,
  };

  const handleDownloadPDF = async () => {
    await generateInvoicePDF(pdfData);
  };

  const handleShareWhatsApp = () => {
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

  const isPaid = invoice.status === "PAID";
  const shopName = companyProfile?.companyName || "Radhe Krushna Refrigeration";
  const shopTagline =
    companyProfile?.tagline ||
    "Specialist in Service & Repair of: Washing Machines, Refrigerators, Microwaves";

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Top Navigation & Action Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <Link
          href="/dashboard/invoices"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Service Bills
        </Link>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="flex-1 sm:flex-initial py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Pencil className="w-4 h-4 text-indigo-400" /> Edit Bill
          </button>

          <button
            onClick={handleDownloadPDF}
            className="flex-1 sm:flex-initial py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>

          <button
            onClick={handleShareWhatsApp}
            className="flex-1 sm:flex-initial py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
            title="Share Service Bill Details via WhatsApp"
          >
            <MessageCircle className="w-4 h-4 fill-white/20" /> Send via WhatsApp
          </button>
        </div>
      </div>

      {/* Printable / Viewable Document Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 relative overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />

        {/* 1. Header & Shop Identity */}
        <div className="flex flex-col md:flex-row justify-between gap-6 border-b border-slate-800/80 pb-6 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
              {shopName}
            </h1>
            <p className="text-xs text-indigo-400 font-medium max-w-md leading-relaxed">
              {shopTagline}
            </p>
            {companyProfile?.address && (
              <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{companyProfile.address}</span>
              </p>
            )}
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-1 flex-wrap">
              {companyProfile?.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  {companyProfile.phone}
                </span>
              )}
              {companyProfile?.gstNumber && (
                <span className="text-slate-500 font-mono text-[11px]">
                  GSTIN: {companyProfile.gstNumber}
                </span>
              )}
            </div>
          </div>

          {/* Bill Document Metadata */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 sm:w-64 shrink-0 flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                Document Type
              </span>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                SERVICE BILL
              </span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 block">Bill Number</span>
              <span className="text-base font-extrabold text-indigo-400 font-mono">
                {invoice.invoiceNumber}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-900 text-xs">
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                Service Date
              </span>
              <span className="text-slate-100 font-bold text-sm">
                {serviceDateFormatted}
              </span>
            </div>
          </div>
        </div>

        {/* 2. Customer & Appliance Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-950/40 border border-slate-800/60 rounded-2xl p-5">
          <div className="space-y-2 min-w-0">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">
              Billed To Customer
            </span>
            <h3 className="text-base font-bold text-slate-100 truncate">{client.name || "Customer"}</h3>

            {client.company && (
              <p className="text-xs text-slate-400 flex items-center gap-1.5 truncate">
                <Building className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="truncate">{client.company}</span>
              </p>
            )}

            {client.phone && (
              <p className="text-xs text-slate-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{client.phone}</span>
              </p>
            )}

            {client.address && (
              <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{client.address}</span>
              </p>
            )}
          </div>

          <div className="space-y-2 min-w-0 md:border-l md:border-slate-800 md:pl-6">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">
              Service Details
            </span>
            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs text-slate-400">Appliance Type:</span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 inline-flex items-center gap-1">
                <Tag className="w-3 h-3 text-indigo-400" />
                {client.category || "Appliance Repair"}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <span className="text-xs text-slate-400">Payment Status:</span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border uppercase ${
                  isPaid
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                }`}
              >
                {invoice.status}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Itemized Repair Line Items Table */}
        <div className="overflow-hidden border border-slate-800 rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/80 text-xs uppercase font-semibold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">#</th>
                  <th className="py-3.5 px-4">Description / Spare Parts</th>
                  <th className="py-3.5 px-4 text-center">Qty</th>
                  <th className="py-3.5 px-4 text-right">Rate (₹)</th>
                  <th className="py-3.5 px-4 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {items.map((item: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 text-xs text-slate-500">{idx + 1}</td>
                    <td className="py-3.5 px-4 text-slate-100 font-medium">{item.description}</td>
                    <td className="py-3.5 px-4 text-center text-slate-300">{item.quantity}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-300">
                      ₹{item.rate.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-100">
                      ₹{item.amount.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4. Total Amount Summary */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-950/80 border border-slate-800">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 block font-medium">
              Thank you for trusting Radhe Krushna Refrigeration!
            </span>
            <span className="text-[11px] text-slate-500 block">
              All spare parts and repairs come with 30-day service warranty.
            </span>
          </div>

          <div className="w-full sm:w-auto text-right sm:border-l sm:border-slate-800 sm:pl-6 pt-3 sm:pt-0 border-t border-slate-800 sm:border-t-0">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">
              Grand Total Amount
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400">
              ₹{(invoice.amount || 0).toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      </div>

      <InvoiceEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        invoice={invoice}
        clients={invoice.client ? [invoice.client] : []}
      />
    </div>
  );
}
