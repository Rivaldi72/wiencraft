"use client";

import { useRef, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Link2,
  Loader2,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ImageUploaderProps =
  | {
      mode: "single";
      value: string;
      onChange: (url: string) => void;
      label?: string;
      hint?: string;
    }
  | {
      mode: "multiple";
      value: string[];
      onChange: (urls: string[]) => void;
      label?: string;
      hint?: string;
    };

export function ImageUploader(props: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [showLinkFallback, setShowLinkFallback] = useState(false);
  const [manualUrl, setManualUrl] = useState("");

  const isUploading = uploadingCount > 0;
  const isMultiple = props.mode === "multiple";

  async function uploadFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).filter((f) => f.size > 0);
    if (files.length === 0) return;

    const filesToUpload = isMultiple ? files : [files[0]];
    setUploadingCount((c) => c + filesToUpload.length);

    const uploadedUrls: string[] = [];
    for (const file of filesToUpload) {
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/admin/uploads", {
          method: "POST",
          body: formData,
        });

        const data = (await res.json().catch(() => ({}))) as {
          url?: string;
          error?: string;
        };

        if (!res.ok || !data.url) {
          toast.error(data.error || `Gagal mengunggah "${file.name}".`);
        } else {
          uploadedUrls.push(data.url);
        }
      } catch {
        toast.error(`Koneksi terganggu saat mengunggah "${file.name}".`);
      } finally {
        setUploadingCount((c) => Math.max(0, c - 1));
      }
    }

    if (uploadedUrls.length > 0) {
      if (props.mode === "multiple") {
        props.onChange([...props.value, ...uploadedUrls]);
      } else {
        props.onChange(uploadedUrls[0]);
      }
      toast.success(
        uploadedUrls.length === 1
          ? "Foto berhasil diunggah."
          : `${uploadedUrls.length} foto berhasil diunggah.`,
      );
    }

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleApplyManualUrl() {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    if (trimmed.includes("..")) {
      toast.error("Link gambar tidak boleh mengandung '..'.");
      return;
    }
    const validLocal = trimmed.startsWith("/") && !trimmed.startsWith("//");
    const validHttps = trimmed.startsWith("https://");
    if (!validLocal && !validHttps) {
      toast.error("Masukkan path lokal (/...) atau link https:// yang valid.");
      return;
    }

    if (props.mode === "multiple") {
      if (!props.value.includes(trimmed)) {
        props.onChange([...props.value, trimmed]);
      }
    } else {
      props.onChange(trimmed);
    }
    setManualUrl("");
    toast.success("Link gambar ditambahkan.");
  }

  function moveImage(index: number, targetIndex: number) {
    if (props.mode !== "multiple") return;
    if (targetIndex < 0 || targetIndex >= props.value.length) return;
    const next = [...props.value];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    props.onChange(next);
  }

  function removeImageAt(index: number) {
    if (props.mode !== "multiple") return;
    props.onChange(props.value.filter((_, idx) => idx !== index));
  }

  return (
    <div className="space-y-3">
      {props.label && (
        <p className="text-sm font-medium text-[oklch(0.18_0.015_60)]">{props.label}</p>
      )}

      {/* Single preview */}
      {props.mode === "single" && props.value && (
        <div className="relative rounded-2xl overflow-hidden border border-[oklch(0.87_0.022_75)] bg-[oklch(0.95_0.020_80)]">
          <div className="aspect-video w-full max-h-56 overflow-hidden flex items-center justify-center bg-[oklch(0.93_0.018_75)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={props.value}
              alt="Preview gambar"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-3 bg-white border-t border-[oklch(0.87_0.022_75)] flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => inputRef.current?.click()}
              disabled={isUploading}
              className="min-h-11 rounded-xl"
            >
              <Upload className="w-4 h-4 mr-1.5" /> Ganti Foto
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => props.onChange("")}
              disabled={isUploading}
              className="min-h-11 rounded-xl text-red-700 border-red-200 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4 mr-1.5" /> Hapus Foto
            </Button>
          </div>
        </div>
      )}

      {/* Multiple previews */}
      {props.mode === "multiple" && props.value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {props.value.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="rounded-2xl overflow-hidden border border-[oklch(0.87_0.022_75)] bg-white flex flex-col"
            >
              <div className="relative aspect-square bg-[oklch(0.93_0.018_75)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Foto ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                {idx === 0 && (
                  <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[oklch(0.60_0.12_40)] text-[oklch(0.975_0.012_80)] shadow-xs">
                    Foto Utama
                  </span>
                )}
              </div>

              <div className="p-2 space-y-1.5">
                {idx > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => moveImage(idx, 0)}
                    className="w-full min-h-11 rounded-xl text-xs font-medium"
                  >
                    <Star className="w-3.5 h-3.5 mr-1 text-[oklch(0.60_0.12_40)]" />
                    Jadikan Utama
                  </Button>
                )}

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={idx === 0}
                    onClick={() => moveImage(idx, idx - 1)}
                    aria-label="Geser ke kiri"
                    className="flex-1 min-h-11 rounded-xl"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={idx === props.value.length - 1}
                    onClick={() => moveImage(idx, idx + 1)}
                    aria-label="Geser ke kanan"
                    className="flex-1 min-h-11 rounded-xl"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => removeImageAt(idx)}
                    aria-label="Hapus foto"
                    className="min-h-11 min-w-11 px-3 rounded-xl text-red-700 border-red-200 hover:bg-red-50"
                  >
                    ✕
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Dropzone / Button */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files.length > 0) {
            void uploadFiles(e.dataTransfer.files);
          }
        }}
        className={`rounded-2xl border-2 border-dashed p-4 text-center transition-colors ${
          dragOver
            ? "border-[oklch(0.60_0.12_40)] bg-[oklch(0.60_0.12_40/8%)]"
            : "border-[oklch(0.87_0.022_75)] bg-[oklch(0.95_0.020_80/60%)]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={isMultiple}
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) {
              void uploadFiles(e.target.files);
            }
          }}
        />

        <Button
          type="button"
          variant="outline"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          className="w-full sm:w-auto min-h-12 h-auto py-3 px-5 rounded-xl bg-white border-[oklch(0.87_0.022_75)] text-[oklch(0.18_0.015_60)] font-semibold hover:bg-[oklch(0.975_0.012_80)] whitespace-normal text-center"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin text-[oklch(0.60_0.12_40)] shrink-0" />
              Mengunggah ({uploadingCount})...
            </>
          ) : (
            <>
              <ImagePlus className="w-4 h-4 mr-2 text-[oklch(0.60_0.12_40)] shrink-0" />
              Pilih Foto dari Galeri / Kamera
            </>
          )}
        </Button>

        <p className="text-xs text-[oklch(0.50_0.02_70)] mt-2">
          {props.hint || "Format JPG, PNG, WebP · Maksimal 10 MB per foto"}
        </p>
      </div>

      {/* Collapsible Manual Link Fallback */}
      <div>
        <button
          type="button"
          onClick={() => setShowLinkFallback((v) => !v)}
          className="inline-flex items-center gap-1.5 min-h-10 text-xs font-medium text-[oklch(0.45_0.02_70)] hover:text-[oklch(0.60_0.12_40)] py-1"
        >
          <Link2 className="w-3.5 h-3.5" />
          <span>Atau tempel link gambar</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${showLinkFallback ? "rotate-180" : ""}`}
          />
        </button>

        {showLinkFallback && (
          <div className="mt-2 flex flex-col sm:flex-row gap-2">
            <Input
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              placeholder="/product-tas-bundar.png atau https://..."
              className="h-11 bg-white"
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleApplyManualUrl}
              className="min-h-11 px-4 rounded-xl shrink-0"
            >
              Pakai
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
