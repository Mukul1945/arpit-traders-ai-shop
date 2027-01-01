import type { ReactNode } from "react";
import { SiteImagesProvider } from "@/features/site-images/SiteImagesProvider";
import type { SiteImagesResult } from "@/features/site-images/public-images";
import { MotionConfig } from "framer-motion";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { BackToTop } from "./BackToTop";

export function SiteLayout({
  children,
  images,
}: {
  children: ReactNode;
  images?: SiteImagesResult;
}) {
  return (
    <SiteImagesProvider initial={images}>
      <MotionConfig reducedMotion="user">
        <div className="flex min-h-screen flex-col bg-background text-foreground">
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingWhatsApp />
          <BackToTop />
        </div>
      </MotionConfig>
    </SiteImagesProvider>
  );
}
