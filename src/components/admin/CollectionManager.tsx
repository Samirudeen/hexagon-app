"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import type { CollectionName } from "@/types/portfolio";
import { ImageUploader } from "./ImageUploader";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "slider"
  | "boolean"
  | "select"
  | "lines"
  | "image";

export interface FieldSchema {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
  defaultValue?: unknown;
}

export function CollectionManager({
  collection,
  title,
  description,
  items,
  fields,
  getSummary,
  onChanged,
  onToast,
}: {
  collection: CollectionName;
  title: string;
  description: string;
  items: Array<Record<string, unknown> & { id: number }>;
  fields: FieldSchema[];
  getSummary: (item: Record<string, unknown>) => {
    heading: string;
    subheading?: string;
    badge?: string;
    thumb?: string;
  };
  onChanged: (updatedItems: Array<Record<string, unknown> & { id: number }>) => void;
  onToast: (msg: string, isError?: boolean) => void;
}) {
  const [editingItem, setEditingItem] = useState<
    (Record<string, unknown> & { id?: number }) | null
  >(null);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    const draft: Record<string, unknown> = {};
    for (const f of fields) {
      if (f.defaultValue !== undefined) {
        draft[f.key] = f.defaultValue;
      } else if (f.type === "boolean") {
        draft[f.key] = false;
      } else if (f.type === "number" || f.type === "slider") {
        draft[f.key] = 90;
      } else if (f.type === "lines") {
        draft[f.key] = [];
      } else if (f.type === "select") {
        draft[f.key] = f.options?.[0]?.value ?? "";
      } else {
        draft[f.key] = "";
      }
    }
    setEditingItem(draft);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setSaving(true);

    try {
      const isEdit = typeof editingItem.id === "number";
      const url = isEdit
        ? `/api/cms/${collection}/${editingItem.id}`
        : `/api/cms/${collection}`;
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingItem),
      });
      const json = (await res.json()) as {
        items?: Array<Record<string, unknown> & { id: number }>;
        error?: string;
      };
      if (!res.ok || !json.items) {
        onToast(json.error || "Failed to save item.", true);
      } else {
        onChanged(json.items);
        setEditingItem(null);
        onToast(isEdit ? "Item updated." : "Item created.");
      }
    } catch {
      onToast("Network error saving item.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this item? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/cms/${collection}/${id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as {
        items?: Array<Record<string, unknown> & { id: number }>;
        error?: string;
      };
      if (!res.ok || !json.items) {
        onToast(json.error || "Failed to delete.", true);
      } else {
        onChanged(json.items);
        onToast("Item deleted.");
      }
    } catch {
      onToast("Network error deleting item.", true);
    }
  };

  const moveItem = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    onChanged(copy);

    try {
      const res = await fetch(`/api/cms/${collection}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: copy.map((i) => i.id) }),
      });
      if (!res.ok) {
        onToast("Failed to save order.", true);
      } else {
        onToast("Order updated.");
      }
    } catch {
      onToast("Network error saving order.", true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">{title}</h2>
          <p className="mt-1 text-sm text-white/60">{description}</p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#C084FC] px-5 py-2.5 font-mono-tech text-xs font-semibold text-white shadow-[0_0_20px_rgba(192,132,252,0.28)] transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          ADD ITEM
        </button>
      </div>

      {/* Item List */}
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center text-sm text-white/50">
            No entries yet. Click &ldquo;ADD ITEM&rdquo; to create your first entry.
          </div>
        ) : (
          items.map((item, idx) => {
            const summary = getSummary(item);
            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0F0C1B] p-4 transition hover:border-[#C084FC]/40"
              >
                <div className="flex min-w-0 items-center gap-4">
                  {summary.thumb && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={summary.thumb}
                      alt=""
                      className="h-12 w-16 shrink-0 rounded-xl border border-white/10 object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <p className="truncate font-display text-base font-semibold text-white">
                        {summary.heading}
                      </p>
                      {summary.badge && (
                        <span className="rounded-full border border-[#C084FC]/40 bg-[#7C3AED]/20 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#E9D5FF]">
                          {summary.badge}
                        </span>
                      )}
                    </div>
                    {summary.subheading && (
                      <p className="mt-0.5 truncate text-xs text-white/55">
                        {summary.subheading}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    title="Move up"
                    className="rounded-lg border border-white/10 p-2 text-white/60 transition hover:border-[#C084FC] hover:text-white disabled:opacity-25"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    title="Move down"
                    className="rounded-lg border border-white/10 p-2 text-white/60 transition hover:border-[#C084FC] hover:text-white disabled:opacity-25"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingItem({ ...item })}
                    title="Edit"
                    className="rounded-lg border border-white/10 p-2 text-[#E9D5FF] transition hover:border-[#C084FC] hover:bg-[#7C3AED]/20"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    title="Delete"
                    className="rounded-lg border border-white/10 p-2 text-rose-300 transition hover:border-rose-400 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setEditingItem(null)}
          />
          <form
            onSubmit={handleSave}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#C084FC]/40 bg-[#0C0915] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-display text-xl font-bold text-white">
                {editingItem.id ? `Edit ${title}` : `New ${title}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {fields.map((field) => {
                const val = editingItem[field.key];

                if (field.type === "image") {
                  return (
                    <ImageUploader
                      key={field.key}
                      label={field.label}
                      value={String(val ?? "")}
                      onChange={(url) =>
                        setEditingItem((prev) =>
                          prev ? { ...prev, [field.key]: url } : prev
                        )
                      }
                    />
                  );
                }

                if (field.type === "boolean") {
                  return (
                    <label
                      key={field.key}
                      className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#120E20] px-4 py-3"
                    >
                      <span className="text-sm text-white/85">{field.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) =>
                          setEditingItem((prev) =>
                            prev ? { ...prev, [field.key]: e.target.checked } : prev
                          )
                        }
                        className="h-4 w-4 accent-[#C084FC]"
                      />
                    </label>
                  );
                }

                if (field.type === "slider") {
                  const num = Number(val ?? 90);
                  return (
                    <div key={field.key}>
                      <div className="mb-1.5 flex justify-between font-mono-tech text-[11px] uppercase tracking-wider text-white/65">
                        <span>{field.label}</span>
                        <span className="text-[#C084FC]">{num}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={num}
                        onChange={(e) =>
                          setEditingItem((prev) =>
                            prev
                              ? { ...prev, [field.key]: Number(e.target.value) }
                              : prev
                          )
                        }
                        className="w-full accent-[#C084FC]"
                      />
                    </div>
                  );
                }

                if (field.type === "select") {
                  return (
                    <div key={field.key}>
                      <label className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-white/65">
                        {field.label}
                      </label>
                      <select
                        value={String(val ?? "")}
                        onChange={(e) =>
                          setEditingItem((prev) =>
                            prev ? { ...prev, [field.key]: e.target.value } : prev
                          )
                        }
                        className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                      >
                        {field.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (field.type === "lines") {
                  const arr = Array.isArray(val) ? (val as string[]) : [];
                  return (
                    <div key={field.key}>
                      <label className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-white/65">
                        {field.label} (one per line)
                      </label>
                      <textarea
                        rows={4}
                        value={arr.join("\n")}
                        onChange={(e) =>
                          setEditingItem((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  [field.key]: e.target.value
                                    .split("\n")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                }
                              : prev
                          )
                        }
                        placeholder={field.placeholder || "Enter one item per line"}
                        className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                      />
                    </div>
                  );
                }

                if (field.type === "textarea") {
                  return (
                    <div key={field.key}>
                      <label className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-white/65">
                        {field.label}
                      </label>
                      <textarea
                        rows={3}
                        required={field.required}
                        value={String(val ?? "")}
                        onChange={(e) =>
                          setEditingItem((prev) =>
                            prev ? { ...prev, [field.key]: e.target.value } : prev
                          )
                        }
                        placeholder={field.placeholder}
                        className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                      />
                    </div>
                  );
                }

                return (
                  <div key={field.key}>
                    <label className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-white/65">
                      {field.label}
                    </label>
                    <input
                      type={field.type === "number" ? "number" : "text"}
                      required={field.required}
                      value={String(val ?? "")}
                      onChange={(e) =>
                        setEditingItem((prev) =>
                          prev
                            ? {
                                ...prev,
                                [field.key]:
                                  field.type === "number"
                                    ? Number(e.target.value)
                                    : e.target.value,
                              }
                            : prev
                        )
                      }
                      placeholder={field.placeholder}
                      className="w-full rounded-xl border border-white/15 bg-[#120E20] px-4 py-2.5 text-sm text-white outline-none focus:border-[#C084FC]"
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-7 flex justify-end gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-full border border-white/15 px-5 py-2.5 font-mono-tech text-xs text-white/75 hover:border-white/35"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-gradient-to-r from-[#7C3AED] to-[#C084FC] px-6 py-2.5 font-mono-tech text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
              >
                {saving ? "SAVING..." : "SAVE CHANGES"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
