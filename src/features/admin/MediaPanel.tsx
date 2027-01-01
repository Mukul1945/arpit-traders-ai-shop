import { useEffect, useState } from "react";
import { CloudUpload, X } from "lucide-react";
import { ApiError, request } from "./api";

export type MediaTarget = { kind: "product" | "video" | "site_image"; id: string; title: string };
type Asset = { id: string; secure_url: string; resource_type: "image" | "video" };
type SignedUpload = { upload_url: string; fields: Record<string, string>; ticket: string };

function sendFile(signed: SignedUpload, file: File, onProgress: (progress: number) => void) {
  if (
    !/^https:\/\/api\.cloudinary\.com\/v1_1\/[\w-]+\/(image|video)\/upload$/.test(signed.upload_url)
  )
    throw new Error("Invalid upload destination");
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", signed.upload_url);
    xhr.timeout = 15 * 60 * 1000;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(
            new Error(
              "Cloudinary rejected the upload. Check file format, size and account limits.",
            ),
          );
    xhr.onerror = () => reject(new Error("Cloudinary connection failed."));
    xhr.ontimeout = () =>
      reject(new Error("Upload timed out. Check your Cloudinary media library before retrying."));
    const body = new FormData();
    for (const [key, value] of Object.entries(signed.fields)) body.append(key, value);
    body.append("file", file);
    xhr.send(body);
  });
}

export function MediaPanel({
  target,
  token,
  busy,
  setBusy,
  onClose,
  onSaved,
  onAuthError,
}: {
  target: MediaTarget;
  token: string;
  busy: boolean;
  setBusy: (value: boolean) => void;
  onClose: () => void;
  onSaved: () => Promise<void>;
  onAuthError?: () => void;
}) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [ticket, setTicket] = useState("");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Loading media…");
  const isVideo = target.kind === "video";
  const isSiteImage = target.kind === "site_image";
  const maxMB = isVideo ? 50 : 8;

  useEffect(() => {
    let active = true;
    request<Asset[]>(`/api/v1/admin/media/${target.kind}/${target.id}`, token)
      .then((result) => {
        if (active) {
          setAssets(result);
          setStatus("");
        }
      })
      .catch(() => {
        if (active) {
          setError("Could not load media. Verify backend permissions.");
          setStatus("");
        }
      });
    return () => {
      active = false;
    };
  }, [target.kind, target.id, token]);

  async function finish(pending: string) {
    setStatus("Verifying file and saving catalog record…");
    const result = await request<Asset[]>("/api/v1/admin/media/complete", token, {
      method: "POST",
      body: JSON.stringify({ ticket: pending }),
    });
    setAssets(result);
    setTicket("");
    setFile(null);
    setStatus(
      isSiteImage
        ? "Image saved to the draft. Close the upload panel, then publish it when ready."
        : "Media saved. Existing public website is unchanged.",
    );
    await onSaved();
  }

  async function upload() {
    if (busy || (!file && !ticket)) return;
    setError("");
    setBusy(true);
    try {
      if (ticket) {
        await finish(ticket);
        return;
      }
      if (!file) return;
      const permitted = isVideo ? ["video/mp4"] : ["image/jpeg", "image/png", "image/webp"];
      if (!permitted.includes(file.type) || file.size <= 0 || file.size > maxMB * 1024 * 1024)
        throw new Error(`Choose a supported file no larger than ${maxMB} MB.`);
      setProgress(0);
      setStatus("Preparing secure upload…");
      const signed = await request<SignedUpload>("/api/v1/admin/media/sign", token, {
        method: "POST",
        body: JSON.stringify({
          kind: target.kind,
          target_id: target.id,
          size: file.size,
          mime_type: file.type,
        }),
      });
      setStatus("Uploading to Cloudinary…");
      await sendFile(signed, file, setProgress);
      // Retain the completion ticket if the association request fails, rather than re-uploading.
      setTicket(signed.ticket);
      await finish(signed.ticket);
    } catch (err) {
      setStatus("");
      if (err instanceof ApiError && [401, 403].includes(err.status)) onAuthError?.();
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  const canUpload = isVideo
    ? !assets.some((asset) => asset.resource_type === "video")
    : assets.length < (isSiteImage ? 1 : 8);
  return (
    <section
      className="mb-5 rounded-xl border border-primary/40 bg-background p-4 sm:p-5"
      aria-label="Media manager"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-secondary">
            {isVideo ? "Video media" : isSiteImage ? "Website image" : "Product images"} —{" "}
            {target.title}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Files are delivered by Cloudinary. Anyone with the delivery URL may view them; drafts
            are not listed on the public website. Upload only promotional media you intend to share.
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (
              !ticket ||
              window.confirm(
                "The file was uploaded but not saved. Close anyway? You may need to remove the unlinked file in Cloudinary.",
              )
            )
              onClose();
          }}
          aria-label="Close media manager"
          className="rounded-lg border p-2"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {assets.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {assets.map((asset) =>
            asset.resource_type === "video" ? (
              <video
                key={asset.id}
                src={asset.secure_url}
                controls
                playsInline
                preload="metadata"
                className="aspect-video w-full rounded-lg bg-black"
              />
            ) : (
              <img
                key={asset.id}
                src={asset.secure_url}
                alt={isVideo ? "Video thumbnail" : isSiteImage ? target.title : "Product image"}
                loading="lazy"
                className="aspect-square w-full rounded-lg border bg-muted object-contain"
              />
            ),
          )}
        </div>
      )}
      {(canUpload || ticket) && (
        <div className="mt-4 space-y-3">
          <label className="block text-sm font-semibold">
            {isVideo ? "Select MP4 (up to 3 minutes)" : "Select JPG, PNG or WebP"} — max {maxMB} MB
            <input
              type="file"
              disabled={busy || !!ticket}
              accept={isVideo ? "video/mp4" : "image/jpeg,image/png,image/webp"}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="mt-2 block w-full rounded-lg border p-2 text-sm"
            />
          </label>
          {busy && (
            <progress max={100} value={progress} className="w-full" aria-label="Upload progress" />
          )}
          <button
            type="button"
            disabled={busy || (!file && !ticket)}
            onClick={() => void upload()}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
          >
            <CloudUpload className="h-4 w-4" />
            {ticket ? "Retry saving uploaded media" : "Upload to Cloudinary"}
          </button>
        </div>
      )}
      {status && (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
