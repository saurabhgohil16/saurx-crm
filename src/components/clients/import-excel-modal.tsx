"use client";

import React, { useState } from "react";
import { parseExcelFile, downloadSampleExcelTemplate } from "@/lib/excel-utils";
import { bulkImportClients } from "@/lib/actions/clients";
import { X, Upload, FileSpreadsheet, Download, Check, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export function ImportExcelModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");
  const [successCount, setSuccessCount] = useState<number | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setParsing(true);
    setError("");
    setSuccessCount(null);

    try {
      const records = await parseExcelFile(selectedFile);
      setParsedData(records);
      if (records.length === 0) {
        setError("No valid client records found. Make sure file contains 'Name' and 'Email' columns.");
      }
    } catch (err: any) {
      setError("Failed to parse Excel file. Please check file format.");
    } finally {
      setParsing(false);
    }
  };

  const handleImportSubmit = async () => {
    if (parsedData.length === 0) return;

    setImporting(true);
    setError("");

    try {
      const res = await bulkImportClients(parsedData);
      if (res.success) {
        setSuccessCount(res.count ?? 0);
        router.refresh();
        setTimeout(() => {
          onClose();
          setParsedData([]);
          setFile(null);
          setSuccessCount(null);
        }, 1500);
      } else {
        setError(res.error || "Failed to import clients.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during import.");
    } finally {
      setImporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl relative my-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" /> Import Customers from Excel / CSV
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successCount !== null && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>Successfully imported {successCount} customer record(s)!</span>
          </div>
        )}

        <div className="space-y-6">
          {/* Top Instruction & Sample Template Link */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-semibold text-slate-200">Supported Formats: .xlsx, .xls, .csv</p>
              <p className="text-slate-400">Must include headers: Name, Email, Phone, Company, Deal Value, Status, Notes.</p>
            </div>
            <button
              onClick={downloadSampleExcelTemplate}
              className="py-2 px-3 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 rounded-xl font-semibold flex items-center gap-1.5 transition shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Sample Excel Template
            </button>
          </div>

          {/* File Selector Dropzone */}
          <div className="border-2 border-dashed border-slate-800 hover:border-indigo-500/50 rounded-2xl p-8 text-center bg-slate-950/40 transition">
            <input
              type="file"
              accept=".xlsx, .xls, .csv"
              onChange={handleFileChange}
              id="excel-file-input"
              className="hidden"
            />
            <label
              htmlFor="excel-file-input"
              className="cursor-pointer flex flex-col items-center justify-center space-y-2"
            >
              <div className="w-12 h-12 rounded-full bg-indigo-600/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
                <Upload className="w-6 h-6" />
              </div>
              <span className="text-sm font-semibold text-slate-200">
                {file ? file.name : "Click to Upload Excel / CSV File"}
              </span>
              <span className="text-xs text-slate-500">Or drag and drop file here</span>
            </label>
          </div>

          {/* Live Preview Table */}
          {parsedData.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Preview ({parsedData.length} Records Found)
                </span>
              </div>
              <div className="max-h-48 overflow-y-auto border border-slate-800 rounded-xl bg-slate-950/80">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900 text-slate-400 sticky top-0 border-b border-slate-800">
                    <tr>
                      <th className="p-2.5">Name</th>
                      <th className="p-2.5">Email</th>
                      <th className="p-2.5">Company</th>
                      <th className="p-2.5">Deal Value</th>
                      <th className="p-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {parsedData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/40">
                        <td className="p-2.5 font-semibold text-slate-100">{row.name}</td>
                        <td className="p-2.5 text-slate-400">{row.email}</td>
                        <td className="p-2.5 text-slate-400">{row.company || "-"}</td>
                        <td className="p-2.5 text-emerald-400 font-semibold">
                          ₹{(row.value || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="p-2.5">{row.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleImportSubmit}
              disabled={parsedData.length === 0 || importing || parsing}
              className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-emerald-600/20 transition disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              {importing ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                `Import ${parsedData.length} Client Records`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
