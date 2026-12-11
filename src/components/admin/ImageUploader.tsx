"use client";

import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";

export function ImageUploader({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Upload failed.");
      } else {
        onChange(data.url);
      }
    } catch {
      setError("Network error uploading file.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/65">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          <div className="relative h-14 w-20 overflow-hidden rounded-xl border border-white/15 bg-[#06050A]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute right-1 top-1 rounded-full bg-black/75 p-0.5 text-white hover:bg-rose-600"
              aria-label="Clear image"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <div className="flex h-14 w-20 items-center justify-center rounded-xl border border-dashed border-white/20 bg-white/[0.02] text-[10px] text-white/35">
            No image
          </div>
        )}

        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or https://..."
            className="flex-1 rounded-xl border border-white/15 bg-[#120E20] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#C084FC]"
          />

          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C084FC]/40 bg-[#7C3AED]/20 px-4 py-2.5 font-mono-tech text-[11px] text-[#E9D5FF] transition hover:bg-[#7C3AED]/35 disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "UPLOADING..." : "UPLOAD"}
          </button>
        </div>
      </div>
      {error && <p className="text-xs text-rose-300">{error}</p>}
    </div>
  );
}
