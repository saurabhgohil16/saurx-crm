export const dynamic = 'force-dynamic';
export const revalidate = 0;

import React from "react";
import { Sidebar } from "@/components/sidebar";
import { Providers } from "@/components/providers";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    redirect("/login");
  }

  // SUPERADMIN completely bypasses subscription and shop checks
  if (session.user?.role !== "SUPERADMIN") {
    if (!session.user?.shopId) {
      redirect("/onboarding");
    }

    const planExpiry = session.user?.planExpiry ? new Date(session.user.planExpiry) : null;
    const isExpired = !planExpiry || new Date() > planExpiry;

    if (!session.user?.isActive || isExpired) {
      redirect("/account-locked");
    }
  }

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

