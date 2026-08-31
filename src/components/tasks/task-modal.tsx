"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TaskSchema, TaskFormValues } from "@/types/crm";
import { createTask } from "@/lib/actions/tasks";
import { X, CheckSquare, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export function TaskModal({
  isOpen,
  onClose,
  clients,
  initialDate,
  task,
}: {
  isOpen: boolean;
  onClose: () => void;
  clients: any[];
  initialDate?: string;
  task?: any;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const isEdit = !!task;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<TaskFormValues>({
    resolver: zodResolver(TaskSchema),
    defaultValues: {
      title: task?.title || "",
      description: task?.description || "",
      dueDate: task?.dueDate
        ? new Date(task.dueDate).toISOString().split("T")[0]
        : initialDate || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      priority: task?.priority || "MEDIUM",
      clientId: task?.clientId || "",
    },
  });

  React.useEffect(() => {
    if (isOpen) {
      reset({
        title: task?.title || "",
        description: task?.description || "",
        dueDate: task?.dueDate
          ? new Date(task.dueDate).toISOString().split("T")[0]
          : initialDate || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        priority: task?.priority || "MEDIUM",
        clientId: task?.clientId || "",
      });
    }
  }, [isOpen, initialDate, task, reset]);

  const onSubmit = async (data: TaskFormValues) => {
    setServerError("");
    const res = await createTask(data);
    if (res.success) {
      reset();
      onClose();
      router.refresh();
    } else {
      setServerError(res.error || "Failed to create task");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl max-md:rounded-b-none max-md:mt-auto p-5 md:p-8 shadow-2xl relative my-auto md:my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-indigo-400" /> {isEdit ? "Edit Repair Task" : "Create New Repair Task"}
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Task Title *
            </label>
            <input
              {...register("title")}
              className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none"
              placeholder="e.g. Source LG Inverter Compressor Relay"
            />
            {errors.title && (
              <p className="text-xs text-red-400 mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Description / Repair Notes
            </label>
            <textarea
              {...register("description")}
              rows={3}
              className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none resize-none"
              placeholder="Fault details, spare parts required, technician notes..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Due Date *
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

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Priority Level *
              </label>
              <select
                {...register("priority")}
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none"
              >
                <option value="LOW" className="bg-slate-900 text-slate-100">Low Priority</option>
                <option value="MEDIUM" className="bg-slate-900 text-slate-100">Medium Priority</option>
                <option value="HIGH" className="bg-slate-900 text-slate-100">High Priority</option>
                <option value="URGENT" className="bg-slate-900 text-slate-100">🔥 URGENT</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Link to Customer (Optional)
            </label>
            <select
              {...register("clientId")}
              className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none"
            >
              <option value="" className="bg-slate-900 text-slate-100">-- None (General Task) --</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900 text-slate-100">
                  {c.name} ({c.company || "Individual"})
                </option>
              ))}
            </select>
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
              className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              {isSubmitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Save Repair Task"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
