import { z } from "zod";
import { apiBase } from "@/features/products/public-catalog";
import { site } from "@/lib/site-config";

const link = z.string().url().nullable();
const reviewSchema = z.object({
  rating: z.number().min(1).max(5).nullable(),
  count: z.number().int().nonnegative().nullable(),
  maps_url: link,
  write_url: link,
  reviews_url: link,
  reviews: z
    .array(
      z.object({
        author: z.string(),
        author_url: link,
        author_photo: link,
        rating: z.number().min(1).max(5),
        text: z.string(),
        relative_time: z.string(),
        review_url: link,
      }),
    )
    .max(5),
  attributions: z.array(z.object({ provider: z.string(), url: link })),
});
export type GoogleReviews = z.infer<typeof reviewSchema>;

export const reviewsEnabled = import.meta.env.VITE_GOOGLE_REVIEWS_ENABLED === "true";

export function googleReviewUrl() {
  const value = import.meta.env.VITE_GOOGLE_REVIEW_URL?.trim();
  try {
    const url = new URL(value ?? "");
    if (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      [
        "google.com",
        "www.google.com",
        "maps.google.com",
        "maps.app.goo.gl",
        "g.page",
        "share.google",
      ].includes(url.hostname)
    ) {
      return url.href;
    }
  } catch {
    /* Use the verified profile link. */
  }
  return site.googleBusinessProfile;
}

export async function loadGoogleReviews(): Promise<GoogleReviews> {
  const response = await fetch(apiBase() + "/api/v1/google-reviews", {
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("Reviews unavailable");
  return reviewSchema.parse(await response.json());
}
