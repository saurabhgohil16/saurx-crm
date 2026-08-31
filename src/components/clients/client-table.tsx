"use client";

import React, { useState } from "react";
import Link from "next/link";
import { deleteClient } from "@/lib/actions/clients";
import { ClientModal } from "@/components/clients/client-modal";
import {
  Edit2,
  Trash2,
  Building,
  Phone,
  MapPin,
  Tag,
  Calendar,
  UserCheck,
  ChevronRight,
} from "lucide-react";
import { useRouter } from "next/navigation";

const STAGE_COLORS: Record<string, string> = {
  "New Enquiry": "bg-blue-500/10 text-blue-400 border-blue-500/30",
  "Waiting for Parts": "bg-purple-500/10 text-purple-400 border-purple-500/30",
  Repaired: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  Cancelled: "bg-red-500/10 text-red-400 border-red-500/30",
  // Legacy fallback mapping
  "Waiting for Parts / Repairing": "bg-purple-500/10 text-purple-400 border-purple-500/30",
  "Repaired & Delivered": "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  "Cancelled / Unrepairable": "bg-red-500/10 text-red-400 border-red-500/30",
  "Inspection Scheduled": "bg-blue-500/10 text-blue-400 border-blue-500/30",
  "Estimate Given": "bg-purple-500/10 text-purple-400 border-purple-500/30",
};

export function ClientTable({ clients }: { clients: any[] }) {
  const router = useRouter();
  const [selectedClient, setSelectedClient] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleEdit = (client: any) => {
    setSelectedClient(client);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this customer record?")) {
      setDeletingId(id);
      await deleteClient(id);
      setDeletingId(null);
      router.refresh();
    }
  };

  return (
    <>
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/60 text-xs uppercase font-semibold text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 md:py-4 px-3 md:px-6">Customer / Job Ticket</th>
                <th className="py-4 px-6 hidden md:table-cell">Phone & Address</th>
                <th className="py-3 md:py-4 px-3 md:px-6">Appliance Type</th>
                <th className="py-3 md:py-4 px-3 md:px-6">Status</th>
                <th className="py-4 px-6 hidden md:table-cell">Repair Estimate</th>
                <th className="py-3 md:py-4 px-3 md:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No customer records found. Click "Add New Customer" to create your first job ticket.
                  </td>
                </tr>
              ) : (
                clients.map((client) => {
                  const stageStyle =
                    STAGE_COLORS[client.status] || "bg-slate-800 text-slate-300 border-slate-700";

                  return (
                    <tr
                      key={client.id}
                      className="hover:bg-slate-800/40 transition-colors group text-xs md:text-sm"
                    >
                      {/* Name & Ticket Info */}
                      <td className="py-3 md:py-4 px-3 md:px-6">
                        <div className="flex items-center gap-2 md:gap-3">
                          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center font-extrabold text-indigo-400 text-xs shrink-0">
                            #{client.callNumber || "—"}
                          </div>
                          <div>
                            <Link
                              href={`/dashboard/customers/${client.id}`}
                              className="font-bold text-slate-100 hover:text-indigo-400 transition flex items-center gap-1 group/link"
                            >
                              <span className="truncate max-w-[130px] md:max-w-none">{client.name}</span>
                              <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover/link:opacity-100 transition-opacity text-indigo-400" />
                            </Link>
                            <span className="text-[11px] md:text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                              <Building className="w-3 h-3 text-slate-500 shrink-0" />
                              <span className="truncate max-w-[120px] md:max-w-none">
                                {client.company || "General"}
                              </span>
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Phone & Address (Hidden on Mobile) */}
                      <td className="py-4 px-6 hidden md:table-cell">
                        <div className="space-y-1 text-xs text-slate-400">
                          {client.phone && (
                            <div className="flex items-center gap-1.5 text-slate-300">
                              <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>{client.phone}</span>
                            </div>
                          )}
                          {client.address && (
                            <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span className="truncate max-w-[200px]">{client.address}</span>
                            </div>
                          )}
                          {client.serviceDate && (
                            <div className="flex items-center gap-1.5 text-indigo-300 text-[11px] pt-0.5">
                              <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                              <span>{new Date(client.serviceDate).toLocaleDateString("en-IN")}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Appliance Type */}
                      <td className="py-3 md:py-4 px-3 md:px-6">
                        <span className="inline-flex items-center gap-1 px-2 md:px-2.5 py-0.5 md:py-1 rounded-lg text-[10px] md:text-xs font-medium bg-slate-800 text-indigo-300 border border-slate-700/80">
                          <Tag className="w-3 h-3 text-indigo-400 hidden sm:inline" />
                          <span className="truncate max-w-[90px] md:max-w-none">{client.category || "General"}</span>
                        </span>
                      </td>

                      {/* Stage Status */}
                      <td className="py-3 md:py-4 px-3 md:px-6">
                        <span
                          className={`inline-flex items-center px-2 md:px-3 py-0.5 md:py-1 rounded-full text-[10px] md:text-xs font-semibold border whitespace-nowrap ${stageStyle}`}
                        >
                          {client.status}
                        </span>
                      </td>

                      {/* Repair Estimate (Hidden on Mobile) */}
                      <td className="py-4 px-6 hidden md:table-cell">
                        <span className="text-sm font-bold text-slate-100">
                          ₹{(client.value || 0).toLocaleString("en-IN")}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/dashboard/customers/${client.id}`}
                            className="py-1.5 px-3 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 text-xs font-semibold transition"
                            title="View Customer History"
                          >
                            History
                          </Link>
                          <button
                            onClick={() => handleEdit(client)}
                            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
                            title="Edit Ticket"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(client.id)}
                            disabled={deletingId === client.id}
                            className="p-2 rounded-xl bg-slate-800/80 hover:bg-red-500/20 text-slate-300 hover:text-red-400 transition cursor-pointer"
                            title="Delete Customer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ClientModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedClient(null);
        }}
        client={selectedClient}
      />
    </>
  );
}
