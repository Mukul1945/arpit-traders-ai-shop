import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import {
  ArrowLeft,
  LockKeyhole,
  Package,
  Clapperboard,
  Layers,
  LogOut,
  Plus,
  Pencil,
  Archive,
  CloudUpload,
  X,
  RefreshCw,
  Image,
  Images,
} from "lucide-react";
import { pageMeta } from "@/lib/seo";
import {
  adminConfigured,
  makeAuthClient,
  request,
  ApiError,
  type Product,
  type ProductInput,
  type Category,
  type Video,
} from "@/features/admin/api";
import logo from "@/assets/logo.webp";
import { MediaPanel, type MediaTarget } from "@/features/admin/MediaPanel";
import { SiteImagesPanel } from "@/features/admin/SiteImagesPanel";

export const Route = createFileRoute("/admin")({
  head: () =>
    pageMeta({
      title: "Admin | Arpit Traders",
      description: "Private shop administration.",
      path: "/admin",
      robots: "noindex, nofollow",
    }),
  component: AdminPage,
});

const inputClass =
  "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const initialDraft = (category: string): ProductInput => ({
  category_id: category,
  slug: "",
  title: "",
  description: "",
  local_intro: "",
  advantages: [],
  specifications: [],
  applications: [],
  status: "draft",
});
type Tab = "products" | "videos" | "categories" | "website-images" | "gallery";
type Data = { products: Product[]; categories: Category[]; videos: Video[] };

function AdminPage() {
  const auth = useRef<ReturnType<typeof makeAuthClient> | null>(null);
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<Data>({ products: [], categories: [], videos: [] });
  const [tab, setTab] = useState<Tab>("products");
  const [editing, setEditing] = useState<{ id?: string; value: ProductInput } | null>(null);
  const [draft, setDraft] = useState({ title: "", slug: "", description: "" });
  const [categoryDraft, setCategoryDraft] = useState({ name: "", slug: "" });
  const [notice, setNotice] = useState("");
  const [archiveTarget, setArchiveTarget] = useState<Product | null>(null);
  const [mediaTarget, setMediaTarget] = useState<MediaTarget | null>(null);
  const [imageUploadOpen, setImageUploadOpen] = useState(false);

  async function load(access: string) {
    const [products, categories, videos] = await Promise.all([
      request<Product[]>("/api/v1/admin/products", access),
      request<Category[]>("/api/v1/categories", access),
      request<Video[]>("/api/v1/admin/videos", access),
    ]);
    setData({ products, categories, videos });
  }
  function reset() {
    setToken("");
    setTab("products");
    setImageUploadOpen(false);
    setData({ products: [], categories: [], videos: [] });
    setEditing(null);
    setArchiveTarget(null);
    setMediaTarget(null);
    setDraft({ title: "", slug: "", description: "" });
    setCategoryDraft({ name: "", slug: "" });
    setNotice("");
  }
  async function signOut() {
    try {
      await auth.current?.auth.signOut({ scope: "local" });
    } catch {
      /* always clear local UI */
    }
    auth.current = null;
    reset();
  }
  async function login(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      auth.current = makeAuthClient();
      const { data: result, error: loginError } = await auth.current.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (loginError || !result.session)
        throw new Error("Unable to sign in. Check your email and password.");
      const access = result.session.access_token;
      await request<{ role: string }>("/api/v1/admin/me", access);
      await load(access);
      setToken(access);
    } catch (err) {
      await signOut();
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setBusy(false);
      setPassword("");
    }
  }
  async function action(fn: () => Promise<void>, message: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
      await load(token);
      setNotice(message);
    } catch (err) {
      if (err instanceof ApiError && [401, 403].includes(err.status)) await signOut();
      setError(err instanceof Error ? err.message : "Unable to complete the action.");
    } finally {
      setBusy(false);
    }
  }
  function updateProduct<K extends keyof ProductInput>(key: K, value: ProductInput[K]) {
    setEditing((old) => (old ? { ...old, value: { ...old.value, [key]: value } } : null));
  }
  async function saveProduct(event: React.FormEvent) {
    event.preventDefault();
    if (!editing) return;
    const item = editing;
    await action(async () => {
      await request(
        item.id ? `/api/v1/admin/products/${item.id}` : "/api/v1/admin/products",
        token,
        { method: item.id ? "PUT" : "POST", body: JSON.stringify(item.value) },
      );
      setEditing(null);
    }, "Product saved in the cloud catalog.");
  }

  return (
    <div className="min-h-screen bg-muted/40 text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <img src={logo} alt="" className="h-10 w-10 object-contain" width={40} height={40} />
            <div>
              <p className="font-extrabold text-secondary">Arpit Traders</p>
              <p className="text-xs text-muted-foreground">Shop administration</p>
            </div>
          </div>
          {token ? (
            <button
              disabled={busy || imageUploadOpen}
              onClick={() => void signOut()}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          ) : (
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-secondary"
            >
              <ArrowLeft className="h-4 w-4" /> Website
            </Link>
          )}
        </div>
      </header>
      {!token ? (
        <main className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
          <div className="rounded-2xl border border-border bg-card p-7 shadow-sm sm:p-9">
            <div className="mb-6 inline-flex rounded-xl bg-secondary p-3 text-white">
              <LockKeyhole className="h-6 w-6" />
            </div>
            <h1 className="text-3xl font-extrabold text-secondary">Owner sign in</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Manage the Arpit Traders catalog and promotional content.
            </p>
            {!adminConfigured ? (
              <p className="mt-5 rounded-lg border border-border bg-muted p-4 text-sm text-muted-foreground">
                The admin connection is not configured in this environment yet. Follow the backend
                setup guide.
              </p>
            ) : (
              <form onSubmit={login} className="mt-6 space-y-4">
                <label className="block text-sm font-semibold">
                  Email
                  <input
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Password
                  <input
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputClass}
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-12 w-full rounded-lg bg-secondary px-4 font-bold text-white disabled:opacity-50"
                >
                  {busy ? "Signing in…" : "Sign in"}
                </button>
              </form>
            )}
            {error && (
              <p role="alert" className="mt-4 text-sm font-medium text-destructive">
                {error}
              </p>
            )}
            <p className="mt-5 text-xs text-muted-foreground">
              Owner accounts are created in Supabase. There is no public registration here.
            </p>
          </div>
        </main>
      ) : (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-secondary">Shop dashboard</h1>
              <p className="mt-1 text-sm text-muted-foreground">Cloud catalog management</p>
            </div>
            {tab !== "website-images" && tab !== "gallery" && (
              <button
                disabled={busy}
                onClick={() => void action(async () => {}, "Catalog refreshed.")}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold"
              >
                <RefreshCw className="h-4 w-4" /> Refresh
              </button>
            )}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {(
              [
                { id: "products", label: "Products", value: data.products.length, icon: Package },
                {
                  id: "videos",
                  label: "Video records",
                  value: data.videos.length,
                  icon: Clapperboard,
                },
                {
                  id: "categories",
                  label: "Categories",
                  value: data.categories.length,
                  icon: Layers,
                },
                { id: "website-images", label: "Website images", value: "Manage", icon: Image },
                { id: "gallery", label: "Gallery", value: "Manage", icon: Images },
              ] as const
            ).map(({ id, label, value, icon: Icon }) => (
              <button
                key={id}
                disabled={busy || imageUploadOpen}
                onClick={() => {
                  setMediaTarget(null);
                  setTab(id);
                  setEditing(null);
                  setArchiveTarget(null);
                  setError("");
                  setNotice("");
                }}
                aria-pressed={tab === id}
                className={`rounded-xl border bg-card p-5 text-left transition-colors ${tab === id ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary/40"}`}
              >
                <div className="flex items-center justify-between text-sm font-medium text-muted-foreground">
                  {label}
                  <Icon className="h-5 w-5" />
                </div>
                <p
                  className={`mt-3 font-extrabold text-secondary ${typeof value === "number" ? "text-3xl" : "text-xl"}`}
                >
                  {value}
                </p>
              </button>
            ))}
          </div>
          <p className="mt-4 rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground">
            Published records appear on the public catalog when the website is connected to this
            API. Draft and archived products stay hidden.
          </p>
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="mt-4 rounded-lg bg-green-100 p-3 text-sm text-green-800">
              {notice}
            </p>
          )}
          <section className="mt-6 rounded-2xl border border-border bg-card p-4 sm:p-6">
            {mediaTarget && (
              <MediaPanel
                key={mediaTarget.id}
                target={mediaTarget}
                token={token}
                busy={busy}
                setBusy={setBusy}
                onClose={() => setMediaTarget(null)}
                onSaved={() => load(token)}
              />
            )}

            {(tab === "website-images" || tab === "gallery") && (
              <SiteImagesPanel
                key={tab}
                mode={tab === "gallery" ? "gallery" : "website"}
                token={token}
                busy={busy}
                setBusy={setBusy}
                onUploadOpenChange={setImageUploadOpen}
                onAuthError={() => {
                  void signOut();
                  setError("Session expired. Please sign in again.");
                }}
              />
            )}

            {tab === "products" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-secondary">Products</h2>
                  <button
                    disabled={busy || !data.categories.length}
                    onClick={() =>
                      setEditing({ value: initialDraft(data.categories[0]?.id ?? "") })
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground"
                  >
                    <Plus className="h-4 w-4" /> New product
                  </button>
                </div>
                {editing && (
                  <form
                    onSubmit={saveProduct}
                    className="mt-5 grid gap-4 rounded-xl border border-border bg-muted/30 p-4 sm:grid-cols-2"
                  >
                    <div className="flex items-center justify-between sm:col-span-2">
                      <h3 className="font-bold">
                        {editing.id ? "Edit product" : "Create product"}
                      </h3>
                      <button
                        type="button"
                        aria-label="Cancel edit"
                        onClick={() => setEditing(null)}
                        className="p-2"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                    <label className="text-sm font-semibold">
                      Title
                      <input
                        required
                        minLength={2}
                        maxLength={150}
                        value={editing.value.title}
                        onChange={(e) => updateProduct("title", e.target.value)}
                        className={inputClass}
                      />
                    </label>
                    <label className="text-sm font-semibold">
                      Slug
                      <input
                        required
                        pattern="[a-z0-9]+(-[a-z0-9]+)*"
                        maxLength={100}
                        value={editing.value.slug}
                        onChange={(e) => updateProduct("slug", e.target.value)}
                        className={inputClass}
                      />
                    </label>
                    <label className="text-sm font-semibold">
                      Category
                      <select
                        required
                        value={editing.value.category_id}
                        onChange={(e) => updateProduct("category_id", e.target.value)}
                        className={inputClass}
                      >
                        {data.categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-sm font-semibold">
                      Status
                      <select
                        value={editing.value.status}
                        onChange={(e) =>
                          updateProduct("status", e.target.value as ProductInput["status"])
                        }
                        className={inputClass}
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published in cloud</option>
                        <option value="archived">Archived</option>
                      </select>
                    </label>
                    <label className="text-sm font-semibold sm:col-span-2">
                      Description
                      <textarea
                        required
                        minLength={2}
                        maxLength={2500}
                        rows={3}
                        value={editing.value.description}
                        onChange={(e) => updateProduct("description", e.target.value)}
                        className={inputClass}
                      />
                    </label>
                    <label className="text-sm font-semibold sm:col-span-2">
                      Local SEO introduction
                      <textarea
                        maxLength={2500}
                        rows={2}
                        value={editing.value.local_intro}
                        onChange={(e) => updateProduct("local_intro", e.target.value)}
                        className={inputClass}
                      />
                    </label>
                    {(["advantages", "specifications", "applications"] as const).map((key) => (
                      <label key={key} className="text-sm font-semibold capitalize">
                        {key} (one per line)
                        <textarea
                          rows={3}
                          value={editing.value[key].join("\n")}
                          onChange={(e) => updateProduct(key, e.target.value.split("\n"))}
                          className={inputClass}
                        />
                      </label>
                    ))}
                    <button
                      disabled={busy}
                      className="min-h-11 rounded-lg bg-secondary px-4 font-bold text-white sm:col-span-2"
                    >
                      Save product
                    </button>
                  </form>
                )}
                <div className="mt-5 divide-y divide-border">
                  {data.products.map((product) => (
                    <div key={product.id} className="flex flex-wrap items-center gap-3 py-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-secondary">{product.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {product.slug} · {product.status}
                        </p>
                      </div>
                      <button
                        disabled={busy}
                        onClick={() => {
                          const { id, ...value } = product;
                          setEditing({ id, value });
                        }}
                        aria-label={`Edit ${product.title}`}
                        className="rounded-lg border border-border p-2.5"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {product.status !== "archived" && (
                        <button
                          disabled={busy}
                          onClick={() =>
                            setMediaTarget({
                              kind: "product",
                              id: product.id,
                              title: product.title,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-2 text-xs font-semibold"
                        >
                          <CloudUpload className="h-4 w-4" /> Images
                        </button>
                      )}
                      {product.status !== "archived" && (
                        <button
                          disabled={busy}
                          onClick={() => setArchiveTarget(product)}
                          aria-label={`Archive ${product.title}`}
                          className="rounded-lg border border-border p-2.5"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  {!data.products.length && (
                    <p className="py-5 text-sm text-muted-foreground">No product records yet.</p>
                  )}
                </div>
                {archiveTarget && (
                  <div className="mt-4 rounded-lg border border-border p-4">
                    <p>
                      Archive {archiveTarget.title}? The record will be hidden from the public API.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setArchiveTarget(null)}
                        className="rounded-lg border border-border px-4 py-2"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void action(async () => {
                            await request(`/api/v1/admin/products/${archiveTarget.id}`, token, {
                              method: "DELETE",
                            });
                            setArchiveTarget(null);
                          }, "Product archived.")
                        }
                        className="rounded-lg bg-secondary px-4 py-2 text-white"
                      >
                        Archive product
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
            {tab === "videos" && (
              <>
                <h2 className="text-xl font-bold text-secondary">Shorts &amp; Reels</h2>
                <div className="mt-4 flex gap-3 rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                  <CloudUpload className="h-6 w-6 shrink-0" />
                  <p>
                    Create a video draft, then upload its MP4. A thumbnail is generated from the
                    video. Review the media before publishing. Publishing requires the video and
                    thumbnail.
                  </p>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void action(async () => {
                      await request("/api/v1/admin/videos", token, {
                        method: "POST",
                        body: JSON.stringify(draft),
                      });
                      setDraft({ title: "", slug: "", description: "" });
                    }, "Video draft created.");
                  }}
                  className="mt-5 grid gap-3 sm:grid-cols-2"
                >
                  <label className="text-sm font-semibold">
                    Title
                    <input
                      required
                      minLength={2}
                      maxLength={150}
                      value={draft.title}
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                  <label className="text-sm font-semibold">
                    Slug
                    <input
                      required
                      pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      maxLength={100}
                      value={draft.slug}
                      onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                  <label className="text-sm font-semibold sm:col-span-2">
                    Description
                    <textarea
                      required
                      minLength={2}
                      maxLength={2500}
                      value={draft.description}
                      onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                  <button
                    disabled={busy}
                    className="rounded-lg bg-secondary px-4 py-3 font-bold text-white"
                  >
                    Create video draft
                  </button>
                </form>
                <div className="mt-5 divide-y divide-border">
                  {data.videos.map((v) => (
                    <div key={v.id} className="flex items-center justify-between gap-3 py-4">
                      <p className="font-semibold">{v.title}</p>
                      <span className="text-xs text-muted-foreground">{v.status}</span>
                      {v.status === "draft" && (
                        <button
                          disabled={busy}
                          onClick={() =>
                            setMediaTarget({ kind: "video", id: v.id, title: v.title })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-semibold"
                        >
                          <CloudUpload className="h-4 w-4" />{" "}
                          {v.media_id ? "View media" : "Upload video"}
                        </button>
                      )}
                      {v.status === "draft" && v.media_id && v.poster_id && (
                        <button
                          disabled={busy}
                          className="rounded-lg bg-secondary px-3 py-2 text-xs font-bold text-white"
                          onClick={() => {
                            if (window.confirm(`Publish "${v.title}" on the public website?`)) {
                              void action(async () => {
                                await request(`/api/v1/admin/videos/${v.id}/publish`, token, {
                                  method: "POST",
                                });
                              }, "Video published.");
                            }
                          }}
                        >
                          Publish video
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
            {tab === "categories" && (
              <>
                <h2 className="text-xl font-bold text-secondary">Categories</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void action(async () => {
                      await request("/api/v1/admin/categories", token, {
                        method: "POST",
                        body: JSON.stringify(categoryDraft),
                      });
                      setCategoryDraft({ name: "", slug: "" });
                    }, "Category created.");
                  }}
                  className="mt-5 grid gap-3 sm:grid-cols-2"
                >
                  <label className="text-sm font-semibold">
                    Name
                    <input
                      required
                      minLength={2}
                      maxLength={120}
                      value={categoryDraft.name}
                      onChange={(e) => setCategoryDraft({ ...categoryDraft, name: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                  <label className="text-sm font-semibold">
                    Slug
                    <input
                      required
                      pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      maxLength={100}
                      value={categoryDraft.slug}
                      onChange={(e) => setCategoryDraft({ ...categoryDraft, slug: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                  <button
                    disabled={busy}
                    className="rounded-lg bg-secondary px-4 py-3 font-bold text-white"
                  >
                    Create category
                  </button>
                </form>
                <div className="mt-5 divide-y divide-border">
                  {data.categories.map((c) => (
                    <p key={c.id} className="py-3 font-semibold">
                      {c.name}
                    </p>
                  ))}
                </div>
              </>
            )}
          </section>
        </main>
      )}
    </div>
  );
}
