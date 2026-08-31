"use client";

import React, { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { ClientModal } from "@/components/clients/client-modal";
import { ImportExcelModal } from "@/components/clients/import-excel-modal";
import { CategoryManagerModal } from "@/components/categories/category-manager-modal";
import { exportClientsToExcel } from "@/lib/excel-utils";
import { Search, Plus, Users, Download, Upload, Tag } from "lucide-react";

const STAGES = [
  "ALL",
  "New Enquiry",
  "Waiting for Parts",
  "Repaired",
  "Cancelled",
];

export function ClientPageHeader({
  search: initialSearch,
  status: initialStatus,
  clients,
}: {
  search: string;
  status: string;
  clients: any[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(initialSearch);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    const params = new URLSearchParams(searchParams.toString());
    if (val) {
      params.set("search", val);
    } else {
      params.delete("search");
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleStatusChange = (status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status && status !== "ALL") {
      params.set("status", status);
    } else {
      params.delete("status");
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
            <Users className="w-6 h-6 text-indigo-400" /> Customer Directory & Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage customer profiles, appliance types, repair estimate statuses, and bulk Excel import/export.
          </p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap self-start md:self-auto">
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            title="Manage Appliance Types (Add/Edit/Delete)"
          >
            <Tag className="w-4 h-4 text-indigo-400" /> Appliance Types
          </button>

          <button
            onClick={() => exportClientsToExcel(clients)}
            className="py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            title="Export current customer list to Excel (.xlsx)"
          >
            <Download className="w-4 h-4 text-emerald-400" /> Export Excel
          </button>

          <button
            onClick={() => setIsImportModalOpen(true)}
            className="py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            title="Import customer records from Excel (.xlsx/.csv)"
          >
            <Upload className="w-4 h-4 text-indigo-400" /> Import Excel
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add New Customer
          </button>
        </div>
      </div>

      {/* Filter Bar & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Stage Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
          {STAGES.map((s) => {
            const isActive = initialStatus === s || (s === "ALL" && !initialStatus);
            return (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                className={`py-2 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                    : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by call #, name, phone, address..."
            className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 text-slate-100 pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none transition"
          />
        </div>
      </div>

      <ClientModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <ImportExcelModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
      />
    </>
  );
}
