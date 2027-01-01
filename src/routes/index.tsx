import { useCatalogRecovery } from "@/features/products/use-catalog-recovery";
import { loadSiteImages, optimizedImageUrl } from "@/features/site-images/public-images";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { loadCatalog, loadShortsPage } from "@/features/products/public-catalog";
import { CatalogError, CatalogPending } from "@/features/products/CatalogError";
import { SiteLayout } from "@/components/site/SiteLayout";
import { faqSchema, pageMeta, jsonLd } from "@/lib/seo";
import { HeroSection, TrustIndicators } from "@/components/home/HeroSection";
import { ProductCategories, FeaturedProducts } from "@/components/home/ProductSections";
import {
  AboutSection,
  LocalSupplySection,
  WhyChooseUs,
  BrandsSection,
} from "@/components/home/InformationSections";
import { Testimonials, FAQSection, CTASection } from "@/components/home/CustomerSections";
import { GuidePreview } from "@/components/home/GuidePreview";
import { ShortsPreview } from "@/components/home/ShortsPreview";
import { faqs } from "@/components/home/home-content";

export const Route = createFileRoute("/")({
  staleTime: 0,
  headers: () => ({ "Cache-Control": "no-store" }),
  errorComponent: CatalogError,
  pendingComponent: CatalogPending,
  loader: async () => {
    const [catalog, shorts, images] = await Promise.all([
      loadCatalog().catch(() => null),
      loadShortsPage().catch(() => null),
      loadSiteImages(),
    ]);
    return { catalog, shorts, images };
  },
  head: ({ loaderData }) => ({
    ...pageMeta({
      title: "Arpit Traders - Hardware & Building Material Shop in Bundki",
      description:
        "Arpit Traders is a trusted hardware and building material shop in Bundki, Bijnor 246762. Authorized ACC Cement and Paras Pipes dealer serving Bundki, Nagina and nearby areas.",
      path: "/",
      image: (() => {
        const image = loaderData?.images.images.find(
          (row) => row.placement === "hero" || row.placement === "about",
        );
        return image ? optimizedImageUrl(image, 1200) : undefined;
      })(),
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: jsonLd(faqSchema(faqs)),
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { catalog, shorts, images } = Route.useLoaderData();
  const router = useRouter();
  useCatalogRecovery(!catalog || !shorts);
  return (
    <SiteLayout images={images}>
      <HeroSection />
      <TrustIndicators />
      {catalog ? (
        <ProductCategories products={catalog.products} />
      ) : (
        <section className="mx-auto max-w-7xl px-4 py-10 text-center" role="status">
          <h2 className="text-xl font-bold text-secondary">
            Product catalog temporarily unavailable
          </h2>
          <p className="mt-2 text-muted-foreground">
            Our catalog is reconnecting automatically. You can also try again or call for product
            availability.
          </p>
          <button
            className="mt-4 rounded-lg bg-secondary px-5 py-3 font-bold text-white"
            onClick={() => void router.invalidate()}
          >
            Try again
          </button>
        </section>
      )}
      {shorts && (
        <ShortsPreview videos={shorts.videos} hasPublished={shorts.published.length > 0} />
      )}
      {catalog && <FeaturedProducts products={catalog.products} />}
      <LocalSupplySection />
      <BrandsSection />
      <AboutSection />
      <WhyChooseUs />
      <Testimonials />
      <GuidePreview />
      <FAQSection />
      <CTASection />
    </SiteLayout>
  );
}
