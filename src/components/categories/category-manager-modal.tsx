"use client";

import React, { useState, useEffect } from "react";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/actions/categories";
import { X, Plus, Edit2, Trash2, Tag, Check, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export function CategoryManagerModal({
  isOpen,
  onClose,
  onCategoriesUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  onCategoriesUpdated?: () => void;
}) {
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadCategories = async () => {
    setLoading(true);
    const res = await getCategories();
    if (res.success) {
      setCategories(res.data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      loadCategories();
    }
  }, [isOpen]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    setError("");
    const res = await createCategory(newCategoryName);
    if (res.success) {
      setNewCategoryName("");
      loadCategories();
      if (onCategoriesUpdated) onCategoriesUpdated();
      router.refresh();
    } else {
      setError(res.error || "Failed to add category");
    }
  };

  const handleStartEdit = (cat: any) => {
    setEditingId(cat.id);
    setEditName(cat.name);
  };

  const handleSaveEdit = async (id: string) => {
    if (!editName.trim()) return;

    setError("");
    const res = await updateCategory(id, editName);
    if (res.success) {
      setEditingId(null);
      loadCategories();
      if (onCategoriesUpdated) onCategoriesUpdated();
      router.refresh();
    } else {
      setError(res.error || "Failed to update category");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this category?")) {
      setError("");
      const res = await deleteCategory(id);
      if (res.success) {
        loadCategories();
        if (onCategoriesUpdated) onCategoriesUpdated();
        router.refresh();
      } else {
        setError(res.error || "Failed to delete category");
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl relative my-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Tag className="w-5 h-5 text-indigo-400" /> Manage Appliance Types
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Add New Category Form */}
        <form onSubmit={handleAdd} className="flex items-center gap-2 mb-6">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Enter new Appliance Type (e.g. Refrigerator, Microwave)..."
            className="flex-1 bg-slate-950/70 border border-slate-800 focus:border-indigo-500 text-slate-100 px-3.5 py-2.5 rounded-xl text-sm outline-none"
          />
          <button
            type="submit"
            disabled={!newCategoryName.trim()}
            className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md transition disabled:opacity-50 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </form>

        {/* Categories List */}
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {loading ? (
            <div className="py-8 text-center text-slate-500 text-sm">Loading categories...</div>
          ) : categories.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-sm">No categories found.</div>
          ) : (
            categories.map((cat) => (
              <div
                key={cat.id}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between gap-3"
              >
                {editingId === cat.id ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 bg-slate-900 border border-indigo-500 text-slate-100 px-3 py-1 rounded-lg text-xs outline-none"
                    />
                    <button
                      onClick={() => handleSaveEdit(cat.id)}
                      className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition"
                      title="Save Category Name"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-1.5 bg-slate-800 text-slate-400 rounded-lg hover:bg-slate-700 transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <Tag className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="text-sm font-semibold text-slate-200">{cat.name}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleStartEdit(cat)}
                        className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded-lg transition"
                        title="Edit Category Name"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id)}
                        className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-end pt-6 border-t border-slate-800 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
