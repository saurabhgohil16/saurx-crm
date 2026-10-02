export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { redirect } from "next/navigation";

export default async function ClientHistoryAliasPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/dashboard/customers/${id}`);
}
