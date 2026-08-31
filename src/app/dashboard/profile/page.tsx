"use client";

import React, { useState, useEffect } from "react";
import { getCompanyProfile, updateCompanyProfile } from "@/lib/actions/company";
import { Building2, Upload, Check, AlertCircle, Save, Sparkles, Image as ImageIcon, FileText } from "lucide-react";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [formData, setFormData] = useState({
    companyName: "",
    tagline: "",
    email: "",
    phone: "",
    address: "",
    gstNumber: "",
    logoUrl: "",
  });

  useEffect(() => {
    async function loadData() {
      const res = await getCompanyProfile();
      if (res.success && res.data) {
        setFormData({
          companyName: res.data.companyName || "",
          tagline: res.data.tagline || "",
          email: res.data.email || "",
          phone: res.data.phone || "",
          address: res.data.address || "",
          gstNumber: res.data.gstNumber || "",
          logoUrl: res.data.logoUrl || "",
        });
      }
      setLoading(false);
    }
    loadData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage(null);

    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });

      const json = await res.json();
      if (json.url) {
        setFormData((prev) => ({ ...prev, logoUrl: json.url }));
        setMessage({ type: "success", text: "Company logo uploaded successfully!" });
      } else {
        setMessage({ type: "error", text: "Logo upload failed." });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Upload failed" });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const res = await updateCompanyProfile(formData);
    if (res.success) {
      setMessage({ type: "success", text: "Company details & logo saved successfully! Will reflect on all invoices." });
    } else {
      setMessage({ type: "error", text: res.error || "Failed to save profile" });
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-500 text-sm">
        Loading company profile settings...
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
          <Building2 className="w-6 h-6 text-indigo-400" /> Shop Profile & Billing Settings
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Customize your shop details, address, GSTIN, and shop logo. These details will automatically appear on all generated PDF Service Bills.
        </p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-sm flex items-center gap-2 border ${
            message.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
              : "bg-red-500/10 border-red-500/30 text-red-400"
          }`}
        >
          {message.type === "success" ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Company Logo Box */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-indigo-400" /> Shop Logo / Header
          </h3>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-28 h-28 rounded-2xl bg-slate-950 border-2 border-dashed border-slate-800 flex items-center justify-center relative overflow-hidden shrink-0">
              {formData.logoUrl ? (
                <img
                  src={formData.logoUrl}
                  alt="Shop Logo"
                  className="w-full h-full object-contain p-2"
                />
              ) : (
                <div className="text-center p-2 text-slate-500">
                  <Building2 className="w-8 h-8 mx-auto mb-1 opacity-50" />
                  <span className="text-[10px] block">No Logo</span>
                </div>
              )}
            </div>

            <div className="space-y-2 text-center sm:text-left">
              <label className="cursor-pointer py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/20 inline-flex items-center gap-2 transition">
                <Upload className="w-4 h-4" />
                <span>{uploading ? "Uploading..." : "Upload New Logo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
              <p className="text-xs text-slate-400">
                Recommended: Square or horizontal PNG/JPG logo (transparent background preferred).
              </p>
            </div>
          </div>
        </div>

        {/* Business Information Box */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" /> Shop & Contact Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Shop / Business Name *
              </label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                required
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none"
                placeholder="Radhe Krushna Refrigeration"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Tagline / Subtitle
              </label>
              <input
                type="text"
                name="tagline"
                value={formData.tagline}
                onChange={handleChange}
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none"
                placeholder="Specialist in Service & Repair of: Washing Machines, Refrigerators, Microwaves"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Billing Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none"
                placeholder="service@radhekrushna.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Phone / Mobile Number
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                GST / Tax Registration ID
              </label>
              <input
                type="text"
                name="gstNumber"
                value={formData.gstNumber}
                onChange={handleChange}
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none"
                placeholder="24AAACR1234F1Z5"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Full Shop Address
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={2}
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none resize-none"
                placeholder="Shop No. 4, Krushna Complex, Near Station Road, Anand, Gujarat 388001"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end gap-4">
          <button
            type="submit"
            disabled={saving || uploading}
            className="py-3 px-6 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-600/20 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Save Profile Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
