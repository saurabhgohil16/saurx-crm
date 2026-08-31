import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;

    const buffer = await file.arrayBuffer();
    const base64Data = Buffer.from(buffer).toString("base64");
    const mimeType = file.type || "application/octet-stream";
    const dataUrl = `data:${mimeType};base64,${base64Data}`;

    // If Cloudinary keys are set, perform upload to Cloudinary API
    if (cloudName && apiKey) {
      const uploadFormData = new FormData();
      uploadFormData.append("file", dataUrl);
      uploadFormData.append("upload_preset", "crm_uploads");

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
        method: "POST",
        body: uploadFormData,
      });

      if (res.ok) {
        const json = await res.json();
        return NextResponse.json({ url: json.secure_url });
      }
    }

    // Fallback: return data URL for seamless preview without requiring active Cloudinary keys
    return NextResponse.json({ url: dataUrl, note: "Uploaded via local data preview" });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: error.message || "Upload failed" }, { status: 500 });
  }
}
