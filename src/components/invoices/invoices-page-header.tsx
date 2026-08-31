"use client";

import React, { useState } from "react";
import { InvoiceModal } from "@/components/invoices/invoice-modal";
import { FileText, Plus } from "lucide-react";

export function InvoicesPageHeader({
  clients,
  totalCount,
}: {
  clients: any[];
  totalCount: number;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
            <FileText className="w-6 h-6 text-emerald-400" /> Service Bills & Billing
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Generate customer service bills with spare parts & labor line items, PDF exports, and 1-click WhatsApp sharing.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/20 transition flex items-center gap-2 cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> Create New Service Bill
        </button>
      </div>

      <InvoiceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        clients={clients}
      />
    </>
  );
}
