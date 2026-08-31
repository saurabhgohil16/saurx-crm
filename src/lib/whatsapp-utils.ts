export function formatWhatsAppNumber(phone: string): string {
  if (!phone) return "";
  let cleaned = phone.replace(/\D/g, "");

  // If 11 digits starting with 0 (e.g. 09876543210), strip leading 0
  if (cleaned.length === 11 && cleaned.startsWith("0")) {
    cleaned = cleaned.substring(1);
  }

  // If 10 digits (standard Indian 10-digit mobile number), prepend 91
  if (cleaned.length === 10) {
    cleaned = `91${cleaned}`;
  }

  return cleaned;
}

export function getWhatsAppLink(phone: string, clientName?: string, billAmount?: number): string {
  const cleanPhone = formatWhatsAppNumber(phone);
  if (!cleanPhone) return "#";

  const defaultMsg = clientName
    ? `Hello ${clientName}, your service bill from Radhe Krushna Refrigeration ${billAmount ? `for amount ₹${billAmount.toLocaleString("en-IN")}` : ""} is ready. Please let us know if you have any questions regarding your appliance repair.`
    : `Hello, reaching out from Radhe Krushna Refrigeration regarding your appliance repair service request.`;

  const encodedMsg = encodeURIComponent(defaultMsg);
  return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedMsg}`;
}

/**
 * Formats a clean, simple text WhatsApp message for a Service Bill (no PDF needed)
 */
export function getInvoiceWhatsAppUrl(
  customer: { name: string; phone: string; category?: string; serviceDate?: string },
  invoice: { invoiceNumber: string; amount: number; status: string }
): string {
  const cleanPhone = formatWhatsAppNumber(customer.phone);
  const formattedAmount = (invoice.amount || 0).toLocaleString("en-IN");
  const applianceType = customer.category || "Appliance Repair";
  const statusDisplay = invoice.status === "PAID" ? "PAID" : "PENDING";
  const serviceDateText = customer.serviceDate
    ? new Date(customer.serviceDate).toLocaleDateString("en-IN")
    : new Date().toLocaleDateString("en-IN");

  const message = `🛠️ *Radhe Krushna Refrigeration* 🛠️
*Service Bill Details:*
*Bill No:* ${invoice.invoiceNumber}
*Customer:* ${customer.name}
*Service Date:* ${serviceDateText}
*Appliance:* ${applianceType}
*Total Amount:* ₹${formattedAmount}
*Payment Status:* ${statusDisplay}

Thank you for choosing Radhe Krushna Refrigeration! For any queries, call us at +91 9106913074.`;

  return cleanPhone
    ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
}

/**
 * Directly opens customer's WhatsApp chat with simple bill text summary
 */
export function openDirectCustomerWhatsAppBill(
  customer: { name: string; phone: string; category?: string; serviceDate?: string },
  invoice: { invoiceNumber: string; amount: number; status: string }
) {
  const waUrl = getInvoiceWhatsAppUrl(customer, invoice);
  window.open(waUrl, "_blank", "noopener,noreferrer");
}
