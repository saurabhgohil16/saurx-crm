import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export interface InvoicePDFData {
  invoiceNumber: string;
  serviceDate?: string;
  date?: string;
  dueDate?: string;
  clientName: string;
  clientCompany?: string | null;
  clientEmail?: string | null;
  items: { description: string; quantity: number; rate: number; amount: number }[];
  totalAmount: number;
  companyProfile?: {
    companyName?: string;
    tagline?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    gstNumber?: string | null;
    logoUrl?: string | null;
  } | null;
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function buildInvoicePDFDoc(data: InvoicePDFData): Promise<jsPDF> {
  const doc = new jsPDF();
  const company = data.companyProfile || {
    companyName: "Radhe Krushna Refrigeration",
    email: "billing@company.com",
  };

  // Header Banner
  doc.setFillColor(30, 41, 59); // Slate-800
  doc.rect(0, 0, 210, 45, "F");

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("SERVICE BILL", 15, 25);

  if (company.tagline) {
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(203, 213, 225); // Slate-300
    doc.text(company.tagline, 15, 34);
  }

  // Draw Company Logo if present
  if (company.logoUrl) {
    try {
      const logoImg = await loadImage(company.logoUrl);
      if (logoImg) {
        doc.addImage(logoImg, "PNG", 102, 6.5, 32, 32);
      }
    } catch (e) {
      console.error("Could not load logo into PDF:", e);
    }
  }

  // Invoice Meta Top Right - ONLY SHOW SERVICE DATE
  const displayServiceDate = data.serviceDate || data.date || new Date().toLocaleDateString("en-IN");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "bold");
  doc.text(`Bill No: ${data.invoiceNumber}`, 145, 21);
  doc.setFont("helvetica", "normal");
  doc.text(`Service Date: ${displayServiceDate}`, 145, 29);

  // SECTION 1: ISSUED BY (Company Details) - Left
  let currentY = 55;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("ISSUED BY (PROVIDER):", 15, currentY);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  currentY += 7;
  doc.text(company.companyName || "Radhe Krushna Refrigeration", 15, currentY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);

  if (company.address) {
    currentY += 5;
    const addressLines = doc.splitTextToSize(company.address, 85);
    doc.text(addressLines, 15, currentY);
    currentY += (addressLines.length - 1) * 4;
  }
  if (company.email || company.phone) {
    currentY += 5;
    doc.text(`Contact: ${company.phone || ""} ${company.email ? "| " + company.email : ""}`, 15, currentY);
  }
  if (company.gstNumber) {
    currentY += 5;
    doc.setFont("helvetica", "bold");
    doc.text(`GSTIN / TAX ID: ${company.gstNumber}`, 15, currentY);
  }

  // SECTION 2: BILL TO (Client Details) - Right
  let rightY = 55;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("BILL TO (CLIENT):", 120, rightY);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  rightY += 7;
  doc.text(data.clientName, 120, rightY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);

  if (data.clientCompany) {
    rightY += 5;
    doc.text(data.clientCompany, 120, rightY);
  }
  if (data.clientEmail) {
    rightY += 5;
    doc.text(`Email: ${data.clientEmail}`, 120, rightY);
  }

  // Determine Table Start Position
  const startTableY = Math.max(currentY, rightY) + 12;

  // Item Table
  const tableRows = (data.items || []).map((item) => {
    const qty = Number(item.quantity) || 1;
    const rate = Number(item.rate) || 0;
    const amount = Number(item.amount ?? qty * rate) || 0;

    return [
      item.description || "Service Item",
      qty.toString(),
      `Rs. ${rate.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
      `Rs. ${amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
    ];
  });

  autoTable(doc, {
    startY: startTableY,
    head: [["Description / Particulars", "Qty", "Rate (₹)", "Amount (₹)"]],
    body: tableRows,
    headStyles: {
      fillColor: [79, 70, 229], // Indigo-600
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    styles: {
      fontSize: 9,
      cellPadding: 5,
    },
    columnStyles: {
      0: { cellWidth: 95 },
      1: { halign: "center" },
      2: { halign: "right" },
      3: { halign: "right" },
    },
  });

  // Total Summary
  const finalY = (doc as any).lastAutoTable.finalY || startTableY + 40;

  doc.setFillColor(248, 250, 252);
  doc.rect(120, finalY + 8, 75, 24, "F");

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("TOTAL AMOUNT:", 125, finalY + 23);

  const safeTotal = Number(data.totalAmount || 0);
  doc.text(
    `Rs. ${safeTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
    190,
    finalY + 23,
    { align: "right" }
  );

  // Footer Note
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated by ${company.companyName} | Thank you for your business!`, 105, 282, { align: "center" });

  return doc;
}

export async function generateInvoicePDF(data: InvoicePDFData) {
  const doc = await buildInvoicePDFDoc(data);
  doc.save(`${data.invoiceNumber}_${data.clientName.replace(/\s+/g, "_")}.pdf`);
}
