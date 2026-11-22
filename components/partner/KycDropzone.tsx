"use client";

import { useState, useRef } from "react";
import { ArrowUp, FileCheck, X, AlertCircle } from "lucide-react";

export interface KycDropzoneProps {
  id: string;
  label?: string;
  required?: boolean;
  file: File | null;
  onFileChange: (file: File | null) => void;
  accept?: string;
  maxSizeMb?: number;
  hintText?: string;
  dropzoneText?: string;
}

export default function KycDropzone({
  id,
  label,
  required = false,
  file,
  onFileChange,
  accept = "image/png,image/jpeg,image/webp,application/pdf",
  maxSizeMb = 10,
  hintText = "PNG, JPG, WebP ou PDF · max 10 Mo",
  dropzoneText = "Cliquez ou glissez votre document",
}: KycDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const selected = files[0];

    // Validation taille (max 10 Mo)
    if (selected.size > maxSizeMb * 1024 * 1024) {
      setError(`Le fichier dépasse la limite de ${maxSizeMb} Mo.`);
      return;
    }

    setError(null);
    onFileChange(selected);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
  };

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2"
        >
          {label} {required && <span className="text-[#E8181B]">*</span>}
        </label>
      )}

      {error && (
        <div className="mb-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {file ? (
        /* FILE SELECTED PREVIEW CARD */
        <div
          className="p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all"
          style={{
            backgroundColor: "var(--card-2)",
            borderColor: "rgba(34, 197, 94, 0.4)",
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <FileCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[var(--text)] truncate">
                {file.name}
              </p>
              <p className="text-[11px] font-mono-receipt text-[var(--muted)]">
                {formatSize(file.size)} · Prêt pour vérification
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onFileChange(null)}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[var(--muted)] hover:text-red-500 transition-colors cursor-pointer"
            aria-label="Supprimer le fichier"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        /* EMPTY DROPZONE */
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`p-6 sm:p-7 rounded-2xl border border-dashed text-center transition-all duration-200 cursor-pointer select-none flex flex-col items-center justify-center gap-1.5 ${
            isDragOver
              ? "border-[#E8181B] bg-[rgba(232,24,27,0.06)] scale-[1.01]"
              : "border-[#E8181B]/50 hover:border-[#E8181B] bg-transparent hover:bg-[rgba(232,24,27,0.02)]"
          }`}
        >
          {/* Upload circle icon with ArrowUp */}
          <div className="w-9 h-9 rounded-full bg-[rgba(232,24,27,0.08)] border border-[#E8181B]/30 text-[#E8181B] flex items-center justify-center mb-1">
            <ArrowUp className="w-4 h-4 stroke-[2.5]" />
          </div>

          <p className="text-xs sm:text-sm font-bold text-[var(--text)]">
            {dropzoneText}
          </p>
          <p className="text-[11px] font-mono-receipt text-[var(--muted)]">
            {hintText}
          </p>
        </div>
      )}
    </div>
  );
}
