import React from "react";
import { getAdminData } from "@/lib/actions/admin";
import { SuperAdminView } from "@/components/superadmin/superadmin-view";

export const revalidate = 0;

export default async function SuperAdminDashboardPage() {
  const res = await getAdminData();
  const users = res.data || [];
  const metrics = res.metrics;

  return <SuperAdminView initialUsers={users} initialMetrics={metrics} />;
}
