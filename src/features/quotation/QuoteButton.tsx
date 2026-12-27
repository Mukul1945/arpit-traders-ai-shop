import { Check, Plus } from "lucide-react";
import { toggleQuotationItem, useQuotationSelection } from "./selection";

export function QuoteButton({ slug, title }: { slug: string; title: string }) {
  const selected = useQuotationSelection().includes(slug);
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={selected ? `Remove ${title} from quotation` : `Add ${title} to quotation`}
      onClick={() => toggleQuotationItem(slug)}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-bold transition-colors focus-visible:ring-2 focus-visible:ring-primary ${selected ? "border-green-700 bg-green-50 text-green-800" : "border-border bg-card text-secondary hover:bg-muted"}`}
    >
      {selected ? (
        <Check aria-hidden="true" className="h-4 w-4" />
      ) : (
        <Plus aria-hidden="true" className="h-4 w-4" />
      )}
      {selected ? "Added to quote" : "Add to quote"}
    </button>
  );
}
