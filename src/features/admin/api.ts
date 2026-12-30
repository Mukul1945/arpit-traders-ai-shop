import { createClient } from "@supabase/supabase-js";

const authUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, "");
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const apiUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "");

function secureUrl(value: string | undefined, allowLocal = false) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return (
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      (url.protocol === "https:" ||
        (allowLocal &&
          import.meta.env.DEV &&
          url.protocol === "http:" &&
          ["localhost", "127.0.0.1"].includes(url.hostname)))
    );
  } catch {
    return false;
  }
}

export const adminConfigured = Boolean(
  secureUrl(authUrl) && publishableKey?.startsWith("sb_publishable_") && secureUrl(apiUrl, true),
);

export function makeAuthClient() {
  if (!adminConfigured) throw new Error("Admin setup is incomplete");
  return createClient(authUrl!, publishableKey!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function request<T>(
  path: string,
  token: string,
  options: RequestInit = {},
): Promise<T> {
  if (!adminConfigured || !path.startsWith("/api/v1/"))
    throw new Error("Backend setup is incomplete");
  const response = await fetch(apiUrl + path, {
    ...options,
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new ApiError(
      response.status,
      response.status === 401
        ? "Session expired. Please sign in again."
        : response.status === 403
          ? "This account is not the authorized shop owner."
          : response.status === 409
            ? "This record conflicts with another record or cannot accept the action."
            : response.status === 502
              ? "Cloudinary verification failed. Check your settings or retry saving the upload."
              : response.status === 422
                ? "Please check the fields and try again."
                : "The backend is not available. Check its configuration and try again.",
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export type Category = { id: string; slug: string; name: string };
export type ProductInput = {
  category_id: string;
  slug: string;
  title: string;
  description: string;
  local_intro: string;
  advantages: string[];
  specifications: string[];
  applications: string[];
  status: "draft" | "published" | "archived";
};
export type Product = ProductInput & { id: string };
export type Video = {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: "draft" | "published" | "archived";
  media_id: string | null;
  poster_id: string | null;
};
