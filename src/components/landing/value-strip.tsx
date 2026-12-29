import React from "react";
import { LayoutGrid, Users, Workflow, ShieldCheck } from "lucide-react";

const VALUES = [
  {
    icon: LayoutGrid,
    label: "Centralized Business Management",
  },
  {
    icon: Users,
    label: "Organized Customer Records",
  },
  {
    icon: Workflow,
    label: "Kanban Service Workflows",
  },
  {
    icon: ShieldCheck,
    label: "Secure Multi-Tenant Access",
  },
];

export function ValueStrip() {
  return (
    <section
      aria-label="Core platform highlights"
      className="border-y border-slate-800/80 bg-slate-900/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {VALUES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center sm:justify-start gap-3 text-slate-300"
              >
                <span className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-sm font-medium">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
