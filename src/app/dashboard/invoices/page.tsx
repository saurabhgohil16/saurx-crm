export const dynamic = 'force-dynamic';
export const revalidate = 0;

import React from "react";
import { getInvoices } from "@/lib/actions/invoices";
import { getClients } from "@/lib/actions/clients";
import { InvoiceList } from "@/components/invoices/invoice-list";
import { InvoicesPageHeader } from "@/components/invoices/invoices-page-header";



export default async function InvoicesPage() {
  const [invoicesRes, clientsRes] = await Promise.all([
    getInvoices(),
    getClients(),
  ]);

  const invoices = invoicesRes.data || [];
  const clients = clientsRes.data || [];

  return (
    <div className="space-y-6">
      <InvoicesPageHeader clients={clients} totalCount={invoices.length} />
      <InvoiceList invoices={invoices} clients={clients} />
    </div>
  );
}
