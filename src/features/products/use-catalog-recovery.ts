import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";

// Retry read-only public loaders a few times while a cold backend starts.
// No background heartbeat or retries for admin writes.
export function useCatalogRecovery(unavailable: boolean) {
  const router = useRouter();
  useEffect(() => {
    if (!unavailable) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    let attempts = 0;
    async function retry() {
      if (stopped || document.visibilityState !== "visible") return;
      attempts++;
      try {
        await router.invalidate();
      } catch {
        /* Existing route error state is retained. */
      }
      if (!stopped && attempts < 3) timer = setTimeout(retry, 15000);
    }
    timer = setTimeout(retry, 15000);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [unavailable, router]);
}
