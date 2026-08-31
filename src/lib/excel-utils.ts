import * as XLSX from "xlsx";

export interface ExcelClientRow {
  Name: string;
  Email: string;
  Phone?: string;
  Company?: string;
  Address?: string;
  Category?: string;
  "Deal Value"?: number;
  Value?: number;
  Status?: string;
  Notes?: string;
}

export function exportClientsToExcel(clients: any[]) {
  const formattedData = clients.map((c, index) => ({
    "S.No": index + 1,
    "Call No": c.callNumber ? `#${c.callNumber}` : "",
    "Service Date": c.serviceDate ? new Date(c.serviceDate).toLocaleDateString("en-IN") : "",
    Name: c.name,
    Email: c.email,
    Mobile: c.phone || "",
    "Appliance (Brand/Model)": c.company || "",
    Address: c.address || "",
    "Appliance Type": c.category || "Refrigerator",
    "Referred By": c.referredBy || "",
    "Parts Used": c.partsUsed || "",
    "Repair Estimate (₹)": c.value || 0,
    Status: c.status || "New Enquiry",
    Notes: c.notes || "",
    "Created Date": new Date(c.createdAt).toLocaleDateString("en-IN"),
  }));

  const worksheet = XLSX.utils.json_to_sheet(formattedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Tickets");

  // Auto-fit column widths
  const max_cols = [
    { wch: 6 },
    { wch: 10 },
    { wch: 14 },
    { wch: 22 },
    { wch: 26 },
    { wch: 18 },
    { wch: 24 },
    { wch: 30 },
    { wch: 18 },
    { wch: 18 },
    { wch: 24 },
    { wch: 18 },
    { wch: 22 },
    { wch: 30 },
    { wch: 14 },
  ];
  worksheet["!cols"] = max_cols;

  XLSX.writeFile(workbook, `RKR_Tickets_${new Date().toISOString().split("T")[0]}.xlsx`);
}

export function downloadSampleExcelTemplate() {
  const sampleData = [
    {
      "Service Date": "2026-09-01",
      Name: "Ramesh Patel",
      Email: "ramesh@gmail.com",
      Mobile: "+91 98250 12345",
      "Appliance (Brand/Model)": "LG Double Door 340L",
      Address: "Shanti Nagar, Anand",
      "Appliance Type": "Refrigerator",
      "Referred By": "Suresh Shah",
      "Parts Used": "Compressor starter capacitor, R134a gas charge",
      "Repair Estimate (₹)": 3500,
      Status: "Waiting for Parts / Repairing",
      Notes: "Cooling coil leak checked.",
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sample_Template");
  XLSX.writeFile(workbook, "RKR_Ticket_Import_Sample.xlsx");
}

export async function parseExcelFile(file: File): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json<any>(worksheet);

        // Normalize keys
        const normalized = json.map((row) => ({
          name: row.Name || row.name || row["Full Name"] || "",
          email: row.Email || row.email || "",
          phone: String(row.Mobile || row.Phone || row.mobile || row.phone || row["Mobile Number"] || ""),
          company: row["Appliance (Brand/Model)"] || row.Company || row.company || "",
          address: row.Address || row.address || row.Location || "",
          category: row["Appliance Type"] || row["Product Category"] || row.Category || row.category || "Refrigerator",
          value: Number(row["Repair Estimate (₹)"] || row["Deal Value (₹)"] || row["Deal Value"] || row.Value || row.value || 0),
          status: row.Status || row.status || "New Enquiry",
          notes: row.Notes || row.notes || "",
          serviceDate: row["Service Date"] || row.serviceDate || "",
          referredBy: row["Referred By"] || row["Reference By"] || row.referredBy || "",
          partsUsed: row["Parts Used"] || row["Parts"] || row.partsUsed || "",
        }));

        // Filter valid rows (must have name and email)
        const validRows = normalized.filter((r) => r.name && r.email);
        resolve(validRows);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
}
