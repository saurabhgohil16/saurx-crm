export const dynamic = 'force-dynamic';
export const revalidate = 0;

import React from "react";
import { getClients } from "@/lib/actions/clients";
import { ClientTable } from "@/components/clients/client-table";
import { ClientPageHeader } from "@/components/clients/client-page-header";



export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const search = params.search || "";
  const status = params.status || "ALL";
  const sort = params.sort || "date-desc";

  const res = await getClients(search, status, sort);
  const clients = res.data || [];

  return (
    <div className="space-y-6">
      <ClientPageHeader search={search} status={status} sort={sort} clients={clients} />
      <ClientTable clients={clients} />
    </div>
  );
}
