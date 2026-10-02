export const dynamic = 'force-dynamic';
export const revalidate = 0;

import React from "react";
import { notFound } from "next/navigation";
import { getInvoiceById } from "@/lib/actions/invoices";
import { getCompanyProfile } from "@/lib/actions/company";
import { InvoicePreview } from "@/components/invoices/invoice-preview";



export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [invoiceRes, companyRes] = await Promise.all([
    getInvoiceById(id),
    getCompanyProfile(),
  ]);

  if (!invoiceRes.success || !invoiceRes.data) {
    notFound();
  }

  const invoice = invoiceRes.data;
  const companyProfile = companyRes.success ? companyRes.data : null;

  return <InvoicePreview invoice={invoice} companyProfile={companyProfile} />;
}
