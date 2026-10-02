export const dynamic = 'force-dynamic';
export const revalidate = 0;

import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getClientById } from "@/lib/actions/clients";
import { getCompanyProfile } from "@/lib/actions/company";
import { CustomerHistoryView } from "@/components/clients/customer-history-view";



export default async function CustomerHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const clientRes = await getClientById(id);

  if (!clientRes.success || !clientRes.data) {
    notFound();
  }

  const companyProfileRes = await getCompanyProfile();
  const companyProfile = companyProfileRes.data;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <CustomerHistoryView client={clientRes.data} companyProfile={companyProfile} />
    </div>
  );
}
