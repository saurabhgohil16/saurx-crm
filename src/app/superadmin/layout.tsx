import React from "react";
import { Sidebar } from "@/components/sidebar";
import { Providers } from "@/components/providers";

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Providers>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex">
        <Sidebar />
        <main className="flex-1 md:pl-64 min-h-screen flex flex-col overflow-x-hidden">
          <div className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">{children}</div>
        </main>
      </div>
    </Providers>
  );
}
