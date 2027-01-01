import { useEffect, useState, type FormEvent } from "react";
import { Archive, Image, Plus, Pencil, RefreshCw, Upload, X } from "lucide-react";
import { ApiError, request } from "./api";
import { MediaPanel } from "./MediaPanel";
import aboutImage from "@/assets/gallery-shop.webp";
import heroImage from "@/assets/hero-store.webp";
import heroMobileImage from "@/assets/hero-store-mobile.webp";
import logoImage from "@/assets/logo.webp";

type Placement = "about" | "hero" | "hero_mobile" | "logo" | "gallery";
type Category = "shop" | "products" | "deliveries" | "construction" | "other";
type ImageDetails = { title: string; alt: string; category: Category; sort_order: number };
type SiteImage = ImageDetails & {
  id: string;
  placement: Placement;
  status: "draft" | "published" | "archived";
  image_url: string | null;
};

const path = "/api/v1/admin/site-images";
const slots = [
  { id: "about", label: "About Us shop photo", src: aboutImage },
  { id: "hero", label: "Homepage banner", src: heroImage },
  { id: "hero_mobile", label: "Mobile homepage banner", src: heroMobileImage },
  { id: "logo", label: "Website logo", src: logoImage },
] as const;
const categories: { value: Category; label: string }[] = [
  { value: "shop", label: "Shop" },
  { value: "products", label: "Products" },
  { value: "deliveries", label: "Deliveries" },
  { value: "construction", label: "Construction" },
  { value: "other", label: "Other" },
];
const inputClass =
  "mt-1.5 block w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const primary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50";
const secondary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold disabled:opacity-50";
type Editor = { id?: string; placement: Placement; details: ImageDetails };

function placementLabel(placement: Placement) {
  return slots.find((slot) => slot.id === placement)?.label ?? "Gallery";
}

export function SiteImagesPanel({
  mode,
  token,
  busy,
  setBusy,
  onAuthError,
  onUploadOpenChange,
}: {
  mode: "website" | "gallery";
  token: string;
  busy: boolean;
  setBusy: (value: boolean) => void;
  onAuthError: () => void;
  onUploadOpenChange: (open: boolean) => void;
}) {
  const [records, setRecords] = useState<SiteImage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editor, setEditor] = useState<Editor | null>(null);
  const [uploadTarget, setUploadTarget] = useState<SiteImage | null>(null);
  const [confirmation, setConfirmation] = useState<{
    record: SiteImage;
    action: "publish" | "archive";
  } | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<Category | "all">("all");

  useEffect(() => {
    onUploadOpenChange(Boolean(uploadTarget));
    return () => onUploadOpenChange(false);
  }, [uploadTarget, onUploadOpenChange]);

  useEffect(() => {
    const ctrl = new AbortController();
    request<SiteImage[]>(path, token, { signal: ctrl.signal })
      .then((result) => {
        if (!ctrl.signal.aborted) {
          setRecords(result);
          setLoaded(true);
        }
      })
      .catch((err: unknown) => {
        if (!ctrl.signal.aborted) {
          setError(err instanceof Error ? err.message : "Could not load images.");
        }
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });
    return () => ctrl.abort();
  }, [token]);

  async function reload() {
    setRecords(await request<SiteImage[]>(path, token));
    setLoaded(true);
  }

  async function perform(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
    } catch (err) {
      if (err instanceof ApiError && [401, 403].includes(err.status)) {
        onAuthError();
      } else {
        setError(err instanceof Error ? err.message : "Unable to complete the image action.");
      }
    } finally {
      setBusy(false);
    }
  }

  function newDraft(placement: Placement) {
    const sort =
      mode === "gallery"
        ? Math.min(
            10000,
            Math.max(
              0,
              ...records.filter((row) => row.placement === "gallery").map((row) => row.sort_order),
            ) + 10,
          )
        : 0;
    setEditor({ placement, details: { title: "", alt: "", category: "shop", sort_order: sort } });
    setConfirmation(null);
    setUploadTarget(null);
    setNotice("");
  }

  function edit(row: SiteImage) {
    const { title, alt, category, sort_order, placement, id } = row;
    setEditor({ id, placement, details: { title, alt, category, sort_order } });
    setConfirmation(null);
    setUploadTarget(null);
  }

  function change<K extends keyof ImageDetails>(key: K, value: ImageDetails[K]) {
    setEditor((old) => (old ? { ...old, details: { ...old.details, [key]: value } } : null));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!editor || busy) return;
    const draft = editor;
    const details = {
      ...draft.details,
      title: draft.details.title.trim(),
      alt: draft.details.alt.trim(),
    };
    if (!details.title || !details.alt) {
      setError("Enter a title and an image description.");
      return;
    }
    await perform(async () => {
      const row = await request<SiteImage>(draft.id ? `${path}/${draft.id}` : path, token, {
        method: draft.id ? "PUT" : "POST",
        body: JSON.stringify(draft.id ? details : { ...details, placement: draft.placement }),
      });
      setEditor(null);
      setRecords((old) =>
        [...old.filter((item) => item.id !== row.id), row].sort(
          (a, b) => a.sort_order - b.sort_order,
        ),
      );
      if (!draft.id) setUploadTarget(row);
      setNotice(draft.id ? "Image details saved." : "Draft created. Select an image to upload.");
      await reload();
    });
  }

  async function confirmAction() {
    if (!confirmation) return;
    const { record, action } = confirmation;
    await perform(async () => {
      const updated = await request<SiteImage>(`${path}/${record.id}/${action}`, token, {
        method: "POST",
      });
      setConfirmation(null);
      setRecords((old) =>
        old.map((item) =>
          item.id === updated.id
            ? updated
            : action === "publish" &&
                updated.placement !== "gallery" &&
                item.placement === updated.placement &&
                item.status === "published"
              ? { ...item, status: "archived" }
              : item,
        ),
      );
      setNotice(
        action === "publish"
          ? "Image published in the cloud catalog."
          : "Image archived. Its Cloudinary file has not been deleted.",
      );
      await reload();
    });
  }

  const gallery = mode === "gallery";
  const filtered = records.filter(
    (row) =>
      (gallery ? row.placement === "gallery" : row.placement !== "gallery") &&
      (showArchived || row.status !== "archived") &&
      (!gallery || categoryFilter === "all" || row.category === categoryFilter),
  );
  // A single upload/editor/confirmation at a time keeps the draft and completion ticket intact.
  const working = busy || Boolean(uploadTarget || editor || confirmation);
  const canManage = loaded && !loading;

  function renderRecord(row: SiteImage) {
    return (
      <article
        key={row.id}
        className="overflow-hidden rounded-xl border border-border bg-background"
      >
        {row.image_url ? (
          <img
            src={row.image_url}
            alt={row.alt}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full bg-muted object-contain"
          />
        ) : (
          <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 bg-muted text-sm text-muted-foreground">
            <Image aria-hidden="true" className="h-8 w-8" /> No image uploaded
          </div>
        )}
        <div className="space-y-3 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="min-w-0 break-words font-bold text-secondary">{row.title}</h3>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${row.status === "published" ? "bg-green-100 text-green-800" : "bg-muted text-muted-foreground"}`}
            >
              {row.status}
            </span>
          </div>
          <p className="break-words text-sm text-muted-foreground">{row.alt}</p>
          {gallery && (
            <p className="text-xs text-muted-foreground">
              {categories.find((c) => c.value === row.category)?.label} · Order {row.sort_order}
            </p>
          )}
          {row.status !== "archived" && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={secondary}
                disabled={working}
                onClick={() => edit(row)}
              >
                <Pencil aria-hidden="true" className="h-4 w-4" /> Edit details
              </button>
              {row.status === "draft" && !row.image_url && (
                <button
                  type="button"
                  className={primary}
                  disabled={working}
                  onClick={() => setUploadTarget(row)}
                >
                  <Upload aria-hidden="true" className="h-4 w-4" /> Upload image
                </button>
              )}
              {row.status === "draft" && row.image_url && (
                <button
                  type="button"
                  className={primary}
                  disabled={working}
                  onClick={() => setConfirmation({ record: row, action: "publish" })}
                >
                  Publish
                </button>
              )}
              <button
                type="button"
                className={secondary}
                disabled={working}
                onClick={() => setConfirmation({ record: row, action: "archive" })}
              >
                <Archive aria-hidden="true" className="h-4 w-4" /> Archive
              </button>
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-secondary">
            {gallery ? "Gallery" : "Website images"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {gallery
              ? "Manage shop, product and delivery photographs."
              : "Create and publish replacements for the photos and logo on your website."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={working || loading}
            className={secondary}
            onClick={() => void perform(reload)}
          >
            <RefreshCw aria-hidden="true" className="h-4 w-4" /> Refresh images
          </button>
          {gallery && (
            <button
              type="button"
              disabled={!canManage || working}
              className={primary}
              onClick={() => newDraft("gallery")}
            >
              <Plus aria-hidden="true" className="h-4 w-4" /> Add gallery image
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-lg bg-green-100 p-3 text-sm text-green-800">
          {notice}
        </p>
      )}
      {loading && (
        <p role="status" className="text-sm text-muted-foreground">
          Loading images…
        </p>
      )}
      {loaded && (
        <div className="flex flex-wrap items-center gap-4">
          {gallery && (
            <label className="flex items-center gap-2 text-sm font-medium">
              Category
              <select
                className="rounded-lg border bg-background px-3 py-2"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value as Category | "all")}
              >
                <option value="all">All categories</option>
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
            />
            Show archived images
          </label>
        </div>
      )}

      {editor && (
        <form
          onSubmit={(e) => void save(e)}
          className="grid gap-4 rounded-xl border border-primary/40 bg-background p-4 sm:grid-cols-2"
        >
          <div className="flex items-start justify-between sm:col-span-2">
            <h3 className="font-bold text-secondary">
              {editor.id ? "Edit image details" : "New image"} — {placementLabel(editor.placement)}
            </h3>
            <button
              type="button"
              className="rounded-lg border p-2"
              disabled={busy}
              onClick={() => setEditor(null)}
              aria-label="Cancel image edit"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <label className="text-sm font-semibold">
            Image title
            <input
              required
              maxLength={150}
              className={inputClass}
              disabled={busy}
              value={editor.details.title}
              onChange={(e) => change("title", e.target.value)}
              placeholder="Arpit Traders shop front"
            />
          </label>
          <label className="text-sm font-semibold">
            Alt text
            <input
              required
              maxLength={200}
              className={inputClass}
              disabled={busy}
              value={editor.details.alt}
              onChange={(e) => change("alt", e.target.value)}
              placeholder="Describe the photo for accessibility and search"
            />
          </label>
          {gallery && (
            <>
              <label className="text-sm font-semibold">
                Image category
                <select
                  className={inputClass}
                  disabled={busy}
                  value={editor.details.category}
                  onChange={(e) => change("category", e.target.value as Category)}
                >
                  {categories.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-semibold">
                Display order
                <input
                  type="number"
                  min={0}
                  max={10000}
                  step={1}
                  required
                  className={inputClass}
                  disabled={busy}
                  value={editor.details.sort_order}
                  onChange={(e) => change("sort_order", Number(e.target.value))}
                />
                <small className="mt-1 block font-normal text-muted-foreground">
                  Lower numbers appear first.
                </small>
              </label>
            </>
          )}
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button type="submit" className={primary} disabled={busy}>
              {editor.id ? "Save details" : "Create draft and upload"}
            </button>
            <button
              type="button"
              className={secondary}
              disabled={busy}
              onClick={() => setEditor(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {uploadTarget && (
        <MediaPanel
          key={uploadTarget.id}
          target={{ kind: "site_image", id: uploadTarget.id, title: uploadTarget.title }}
          token={token}
          busy={busy}
          setBusy={setBusy}
          onClose={() => setUploadTarget(null)}
          onSaved={reload}
          onAuthError={onAuthError}
        />
      )}

      {confirmation && (
        <div
          role="group"
          aria-label="Confirm image action"
          className="rounded-xl border border-primary/40 bg-background p-4"
        >
          <h3 className="font-bold">
            {confirmation.action === "publish" ? "Publish this image?" : "Archive this image?"}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {confirmation.record.title}.{" "}
            {confirmation.action === "publish"
              ? confirmation.record.placement === "gallery"
                ? "This photo will be included in the published gallery."
                : "This will replace the previously published image for this section."
              : "The image will be hidden from the catalog. The Cloudinary file will remain saved."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              className={primary}
              onClick={() => void confirmAction()}
            >
              {confirmation.action === "publish" ? "Confirm publish" : "Confirm archive"}
            </button>
            <button
              type="button"
              disabled={busy}
              className={secondary}
              onClick={() => setConfirmation(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {canManage &&
        (gallery ? (
          filtered.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map(renderRecord)}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              No gallery images match this selection. Add a gallery image to get started.
            </div>
          )
        ) : (
          <div className="space-y-6">
            {slots.map((slot) => {
              const rows = filtered.filter((row) => row.placement === slot.id);
              const published = records.find(
                (row) => row.placement === slot.id && row.status === "published",
              );
              return (
                <section key={slot.id} className="rounded-xl border border-border p-4">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold text-secondary">{slot.label}</h3>
                    <button
                      type="button"
                      className={primary}
                      disabled={working}
                      onClick={() => newDraft(slot.id)}
                    >
                      <Plus aria-hidden="true" className="h-4 w-4" />{" "}
                      {published ? "Replace image" : "Upload new image"}
                    </button>
                  </div>
                  {!published && (
                    <div className="mb-4 flex items-center gap-3 rounded-lg bg-muted/40 p-3">
                      <img
                        src={slot.src}
                        alt={slot.label}
                        loading="lazy"
                        className="h-20 w-28 rounded-md bg-muted object-contain"
                      />
                      <p className="text-sm text-muted-foreground">
                        Default website image. No custom image published yet.
                      </p>
                    </div>
                  )}
                  {rows.length > 0 && (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {rows.map(renderRecord)}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        ))}
    </div>
  );
}
