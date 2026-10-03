"use client";

import React, { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { ClientModal } from "@/components/clients/client-modal";
import { ImportExcelModal } from "@/components/clients/import-excel-modal";
import { CategoryManagerModal } from "@/components/categories/category-manager-modal";
import { exportClientsToExcel } from "@/lib/excel-utils";
import { Search, Plus, Users, Download, Upload, Tag, ArrowUpDown } from "lucide-react";

const STAGES = [
  "ALL",
  "New Enquiry",
  "Waiting for Parts",
  "Repaired",
  "Cancelled",
];

const SORT_OPTIONS = [
  { value: "date-desc", label: "Date Added (Newest First)" },
  { value: "date-asc", label: "Date Added (Oldest First)" },
  { value: "callNumber-asc", label: "Customer ID (1 → N)" },
  { value: "callNumber-desc", label: "Customer ID (N → 1)" },
  { value: "name-asc", label: "Customer Name (A → Z)" },
  { value: "name-desc", label: "Customer Name (Z → A)" },
  { value: "value-desc", label: "Estimate Amount (High → Low)" },
  { value: "value-asc", label: "Estimate Amount (Low → High)" },
  { value: "status-asc", label: "Service Status" },
];

export function ClientPageHeader({
  search: initialSearch,
  status: initialStatus,
  sort: initialSort,
  clients,
}: {
  search: string;
  status: string;
  sort?: string;
  clients: any[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(initialSearch);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  const currentSort = initialSort || "date-desc";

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

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    if (val && val !== "date-desc") {
      params.set("sort", val);
    } else {
      params.delete("sort");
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

      {/* Filter Bar & Search + Sort */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Stage Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0">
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

        {/* Controls: Search & Sort Dropdown */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
          {/* Sorting Dropdown */}
          <div className="relative w-full sm:w-56">
            <ArrowUpDown className="absolute left-3 top-3 h-4 w-4 text-indigo-400 pointer-events-none" />
            <select
              value={currentSort}
              onChange={handleSortChange}
              className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 text-slate-200 pl-9 pr-3 py-2 rounded-xl text-xs outline-none transition appearance-none cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-slate-900 text-slate-100">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by ID #, name, phone..."
              className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 text-slate-100 pl-10 pr-4 py-2 rounded-xl text-xs outline-none transition"
            />
          </div>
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
