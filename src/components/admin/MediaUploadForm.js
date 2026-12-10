"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";

/**
 * Upload a file to Supabase Storage through a signed URL
 * (Phase 4, slice 2; DATABASE_SCHEMA.md §2.8).
 *
 * The client never holds the service-role key: it asks the
 * server for a signed upload URL (POST /api/admin/media/
 * sign-upload), PUTs the file to that URL, and reports the
 * storage path back so the register form can record it. The
 * storage bucket does not exist yet, so until it is created the
 * request fails with a clear message — uploads are not silently
 * broken.
 * @param {object} props
 * @param {string} props.productId - The product the file belongs to.
 * @param {(path: string) => void} props.onUploaded - Called with the
 *   storage path once the upload succeeds.
 * @returns {import("react").ReactElement}
 */
export default function MediaUploadForm({ productId, onUploaded }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  /**
   * @param {object} event
   */
  async function upload(event) {
    event.preventDefault();
    setError("");
    setStatus("");
    if (!file) {
      setError("Choose a file first.");
      return;
    }
    if (!productId) {
      setError("Choose a product first — uploads are product-scoped.");
      return;
    }
    setBusy(true);
    try {
      const signResponse = await fetch("/api/admin/media/sign-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId,
          filename: file.name,
          content_type: file.type || "application/octet-stream",
        }),
      });
      const sign = await signResponse.json();
      if (!sign.ok) {
        setError(sign.error ?? "Could not create an upload URL.");
        return;
      }
      const putResponse = await fetch(sign.signedUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });
      if (!putResponse.ok) {
        setError(`Upload failed (HTTP ${putResponse.status}).`);
        return;
      }
      setStatus(`Uploaded: ${sign.path}`);
      onUploaded(sign.path);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <h3 className="text-base font-semibold text-ink">Upload a file</h3>
      <p className="mt-1 text-sm text-muted">
        Uploads go through a signed URL — the file is stored in Supabase
        Storage and the storage path is recorded below. Until the
        product-media bucket is created, uploads are unavailable; register
        the row with an original URL instead.
      </p>
      <form onSubmit={upload} className="mt-3 flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1">
          <label htmlFor="media-file" className="mb-1 block text-sm font-medium text-ink">
            File
          </label>
          <input
            id="media-file"
            type="file"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink"
          />
        </div>
        <Button type="submit" disabled={busy || !file} variant="secondary">
          {busy ? "Uploading…" : "Upload"}
        </Button>
      </form>
      {error ? (
        <p role="alert" className="mt-3 rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
          {error}
        </p>
      ) : null}
      {status ? (
        <p role="status" className="mt-3 text-sm text-ink">{status}</p>
      ) : null}
    </div>
  );
}
