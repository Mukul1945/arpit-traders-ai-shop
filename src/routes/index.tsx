import { createFileRoute } from "@tanstack/react-router";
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
  head: () => ({
    ...pageMeta({
      title: "Arpit Traders - Hardware & Building Material Shop in Bundki",
      description:
        "Arpit Traders is a trusted hardware and building material shop in Bundki, Bijnor 246762. Authorized ACC Cement and Paras Pipes dealer serving Bundki, Nagina and nearby areas.",
      path: "/",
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
  return (
    <SiteLayout>
      <HeroSection />
      <TrustIndicators />
      <ProductCategories />
      <ShortsPreview />
      <FeaturedProducts />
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
