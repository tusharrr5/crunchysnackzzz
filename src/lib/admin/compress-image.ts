"use client";

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return `${file.name}: only JPG, PNG or WebP images are allowed.`;
  if (file.size > MAX_UPLOAD_BYTES) return `${file.name}: images must be 5 MB or smaller.`;
  return null;
}

/**
 * Resize (max 1600px) and re-encode to WebP in the browser before uploading.
 * Browsers that can't encode WebP fall back to JPEG; the server converts those.
 */
export async function compressImage(file: File, fileBaseName: string, maxDim = 1600, quality = 0.82): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const encode = (type: string, q: number) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, q));
  let blob = await encode("image/webp", quality);
  if (!blob || blob.type !== "image/webp") blob = await encode("image/jpeg", 0.88);
  if (!blob) return file;

  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  // Keep whichever is smaller (an already-optimised WebP may not shrink).
  if (blob.size >= file.size && file.type === "image/webp") return new File([file], `${fileBaseName}.webp`, { type: file.type });
  return new File([blob], `${fileBaseName}.${ext}`, { type: blob.type });
}
