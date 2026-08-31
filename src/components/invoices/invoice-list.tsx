"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { generateInvoicePDF } from "@/lib/pdf-generator";
import { deleteInvoice } from "@/lib/actions/invoices";
import { getCompanyProfile } from "@/lib/actions/company";
import Link from "next/link";
import { openDirectCustomerWhatsAppBill } from "@/lib/whatsapp-utils";
import { InvoiceEditModal } from "@/components/invoices/invoice-edit-modal";
import { Download, Trash2, FileText, Building, MessageCircle, Eye, Pencil } from "lucide-react";

export function InvoiceList({ invoices, clients = [] }: { invoices: any[]; clients?: any[] }) {
  const router = useRouter();
  const [editingInvoice, setEditingInvoice] = useState<any | null>(null);

  const handleDownloadPDF = async (invoice: any) => {
    let rawItems: any[] = [];
    try {
      rawItems = typeof invoice.items === "string" ? JSON.parse(invoice.items) : invoice.items || [];
    } catch {
      rawItems = [{ description: "Appliance Repair Service", quantity: 1, rate: invoice.amount, amount: invoice.amount }];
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

    const companyRes = await getCompanyProfile();
    const companyProfile = companyRes.success ? companyRes.data : null;

    await generateInvoicePDF({
      invoiceNumber: invoice.invoiceNumber,
      serviceDate: invoice.client?.serviceDate
        ? new Date(invoice.client.serviceDate).toLocaleDateString("en-IN")
        : new Date(invoice.createdAt).toLocaleDateString("en-IN"),
      clientName: invoice.client?.name || "Customer",
      clientCompany: invoice.client?.company || null,
      clientEmail: invoice.client?.email || "",
      items,
      totalAmount: invoice.amount,
      companyProfile,
    });
  };

  const handleShareWhatsApp = (invoice: any) => {
    openDirectCustomerWhatsAppBill(
      {
        name: invoice.client?.name || "Customer",
        phone: invoice.client?.phone || "",
        category: invoice.client?.category,
        serviceDate: invoice.client?.serviceDate,
      },
      { invoiceNumber: invoice.invoiceNumber, amount: invoice.amount, status: invoice.status }
    );
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this service bill?")) {
      await deleteInvoice(id);
      router.refresh();
    }
  };

  if (invoices.length === 0) {
    return (
      <div className="p-12 text-center bg-slate-900/90 border border-slate-800 rounded-2xl">
        <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-300">No Service Bills Found</h3>
        <p className="text-xs text-slate-500 mt-1">
          Click "Create New Service Bill" to generate itemized customer invoices.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {invoices.map((inv) => (
          <div
            key={inv.id}
            className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 backdrop-blur-md overflow-hidden flex flex-col justify-between hover:border-slate-700 transition group shadow-xl"
          >
            <div>
              <div className="flex items-center justify-between mb-3 min-w-0">
                <span className="text-sm font-bold text-indigo-400 flex items-center gap-1.5 truncate">
                  <FileText className="w-4 h-4 shrink-0" /> {inv.invoiceNumber}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase shrink-0">
                  {inv.status}
                </span>
              </div>

              <div className="space-y-1 mb-4 min-w-0">
                <h4 className="text-sm font-bold text-slate-100 truncate leading-snug">
                  {inv.client?.name || "Customer"}
                </h4>
                {inv.client?.company && (
                  <p className="text-xs text-slate-400 flex items-center gap-1 truncate">
                    <Building className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="truncate">{inv.client.company}</span>
                  </p>
                )}
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 mb-4 flex items-center justify-between min-w-0">
                <div className="min-w-0">
                  <span className="text-[10px] uppercase font-semibold text-slate-500 block">
                    Total Service Charge
                  </span>
                  <span className="text-lg font-bold text-slate-100 truncate block">
                    ₹{(inv.amount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] uppercase font-semibold text-slate-500 block">
                    Service Date
                  </span>
                  <span className="text-xs font-semibold text-slate-300">
                    {inv.client?.serviceDate
                      ? new Date(inv.client.serviceDate).toLocaleDateString("en-IN")
                      : new Date(inv.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 gap-2 flex-wrap sm:flex-nowrap">
              <div className="flex items-center gap-2">
                <Link
                  href={`/dashboard/invoices/${inv.id}`}
                  className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  title="Preview Service Bill"
                >
                  <Eye className="w-3.5 h-3.5 text-indigo-400" /> Preview
                </Link>

                <button
                  onClick={() => setEditingInvoice(inv)}
                  className="py-2 px-3 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  title="Edit Service Bill Details"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>

                <button
                  onClick={() => handleDownloadPDF(inv)}
                  className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  title="Download PDF"
                >
                  <Download className="w-3.5 h-3.5" /> PDF
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleShareWhatsApp(inv)}
                  className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition cursor-pointer"
                  title="Send Service Bill via WhatsApp"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-white/20" /> WhatsApp
                </button>

                <button
                  onClick={() => handleDelete(inv.id)}
                  className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-slate-800 transition cursor-pointer"
                  title="Delete Service Bill"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editingInvoice && (
        <InvoiceEditModal
          isOpen={!!editingInvoice}
          onClose={() => setEditingInvoice(null)}
          invoice={editingInvoice}
          clients={clients}
        />
      )}
    </>
  );
}
