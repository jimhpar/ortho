"use client";

import React, { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { Briefcase, Plus, Edit2, Trash2, Check, X } from "lucide-react";
import { IncomeSource } from "@/lib/types";
import { useLanguageTheme } from "@/context/LanguageThemeContext";

export default function SourcesPage() {
  const { t } = useLanguageTheme();
  const [sources, setSources] = useState<IncomeSource[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newSrcName, setNewSrcName] = useState<string>("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string>("");

  const loadSources = () => {
    setLoading(true);
    fetch("/api/sources")
      .then((r) => r.json())
      .then((d) => setSources(d.sources || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSources();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSrcName.trim()) return;

    const res = await fetch("/api/sources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newSrcName.trim() }),
    });

    if (res.ok) {
      setNewSrcName("");
      loadSources();
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (!editingName.trim()) return;

    const res = await fetch("/api/sources", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name: editingName.trim() }),
    });

    if (res.ok) {
      setEditingId(null);
      setEditingName("");
      loadSources();
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete income source "${name}"?`)) return;

    const res = await fetch(`/api/sources?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      loadSources();
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-3xl mx-auto">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center space-x-2">
            <Briefcase className="w-5 h-5 text-ortho-accent-emerald" />
            <span>{t("manageSourcesTitle")}</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-sans">
            {t("manageSourcesSubtitle")}
          </p>
        </div>

        {/* Add New Source Box */}
        <form onSubmit={handleAdd} className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-4 sm:p-5 shadow-sm flex items-center space-x-3 transition-colors">
          <input
            type="text"
            required
            placeholder={t("newSource")}
            value={newSrcName}
            onChange={(e) => setNewSrcName(e.target.value)}
            className="flex-1 px-4 py-2.5 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-2xl text-xs sm:text-sm outline-none focus:border-ortho-accent-emerald transition-colors"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-ortho-accent-emerald hover:bg-emerald-600 text-white dark:text-black font-bold text-xs sm:text-sm rounded-2xl shadow-sm shadow-emerald-500/20 flex items-center space-x-1.5 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>{t("addSource")}</span>
          </button>
        </form>

        {/* Sources List */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 shadow-sm transition-colors space-y-2">
          {loading ? (
            <div className="py-12 text-center text-xs text-gray-400 font-mono">Loading sources...</div>
          ) : sources.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-400">No sources found.</div>
          ) : (
            sources.map((src) => (
              <div
                key={src.id}
                className="p-3.5 rounded-2xl bg-black/5 dark:bg-black/20 border border-ortho-border-light dark:border-ortho-border-dark flex items-center justify-between text-xs sm:text-sm transition-colors hover:border-gray-400 dark:hover:border-gray-600"
              >
                {editingId === src.id ? (
                  <div className="flex items-center space-x-2 w-full">
                    <input
                      type="text"
                      autoFocus
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-white dark:bg-black/60 border border-ortho-accent-emerald rounded-xl outline-none text-xs sm:text-sm"
                    />
                    <button
                      onClick={() => handleSaveEdit(src.id)}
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
                      <div className="w-8 h-8 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center font-bold">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {src.name}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setEditingId(src.id);
                          setEditingName(src.name);
                        }}
                        className="p-2 rounded-xl text-gray-400 hover:text-ortho-accent-emerald hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                        title="Edit Source Name"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(src.id, src.name)}
                        className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                        title="Delete Source"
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

