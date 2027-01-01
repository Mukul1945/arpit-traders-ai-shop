import { useRouter } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";

export function CatalogError({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <SiteLayout>
      <section className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-secondary">
          The shop catalog is temporarily unavailable
        </h1>
        <p className="mt-3 text-muted-foreground">
          The server may be starting. Please try again in a moment.
        </p>
        <button
          className="mt-5 rounded-lg bg-secondary px-5 py-3 font-bold text-white"
          onClick={() => {
            reset();
            void router.invalidate();
          }}
        >
          Try again
        </button>
      </section>
    </SiteLayout>
  );
}

export function CatalogPending() {
  return (
    <SiteLayout>
      <section className="mx-auto max-w-3xl px-4 py-20 text-center" role="status">
        <p className="text-lg font-semibold text-secondary">Loading the shop catalog…</p>
      </section>
    </SiteLayout>
  );
}
