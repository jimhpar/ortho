"use client";

import React, { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { Tag, Plus, Edit2, Trash2, Check, X } from "lucide-react";
import { Category } from "@/lib/types";
import { useLanguageTheme } from "@/context/LanguageThemeContext";

export default function CategoriesPage() {
  const { t } = useLanguageTheme();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newCatName, setNewCatName] = useState<string>("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string>("");

  const loadCategories = () => {
    setLoading(true);
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCatName.trim() }),
    });

    if (res.ok) {
      setNewCatName("");
      loadCategories();
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (!editingName.trim()) return;

    const res = await fetch("/api/categories", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name: editingName.trim() }),
    });

    if (res.ok) {
      setEditingId(null);
      setEditingName("");
      loadCategories();
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete category "${name}"?`)) return;

    const res = await fetch(`/api/categories?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      loadCategories();
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-3xl mx-auto">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center space-x-2">
            <Tag className="w-5 h-5 text-ortho-accent-emerald" />
            <span>{t("manageCategoriesTitle")}</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-sans">
            {t("manageCategoriesSubtitle")}
          </p>
        </div>

        {/* Add New Category Box */}
        <form onSubmit={handleAdd} className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-4 sm:p-5 shadow-sm flex items-center space-x-3 transition-colors">
          <input
            type="text"
            required
            placeholder={t("newCategory")}
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            className="flex-1 px-4 py-2.5 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-2xl text-xs sm:text-sm outline-none focus:border-ortho-accent-emerald transition-colors"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-ortho-accent-emerald hover:bg-emerald-600 text-white dark:text-black font-bold text-xs sm:text-sm rounded-2xl shadow-sm shadow-emerald-500/20 flex items-center space-x-1.5 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>{t("addCategory")}</span>
          </button>
        </form>

        {/* Categories List */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 shadow-sm transition-colors space-y-2">
          {loading ? (
            <div className="py-12 text-center text-xs text-gray-400 font-mono">Loading categories...</div>
          ) : categories.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-400">No categories found.</div>
          ) : (
            categories.map((cat) => (
              <div
                key={cat.id}
                className="p-3.5 rounded-2xl bg-black/5 dark:bg-black/20 border border-ortho-border-light dark:border-ortho-border-dark flex items-center justify-between text-xs sm:text-sm transition-colors hover:border-gray-400 dark:hover:border-gray-600"
              >
                {editingId === cat.id ? (
                  <div className="flex items-center space-x-2 w-full">
                    <input
                      type="text"
                      autoFocus
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-white dark:bg-black/60 border border-ortho-accent-emerald rounded-xl outline-none text-xs sm:text-sm"
                    />
                    <button
                      onClick={() => handleSaveEdit(cat.id)}
                      className="p-2 bg-green-500/10 text-green-500 hover:bg-green-500/20 rounded-xl"
                      title="Save"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-xl"
                      title="Cancel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-xl bg-ortho-accent-emerald/10 text-ortho-accent-emerald flex items-center justify-center font-bold">
                        <Tag className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {cat.name}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setEditingId(cat.id);
                          setEditingName(cat.name);
                        }}
                        className="p-2 rounded-xl text-gray-400 hover:text-ortho-accent-emerald hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                        title="Edit Category Name"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id, cat.name)}
                        className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}

