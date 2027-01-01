import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site-config";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageMeta({
      title: "Privacy and website terms | Arpit Traders",
      description: "How Arpit Traders handles website enquiries and third-party services.",
      path: "/privacy",
    }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <SiteLayout>
      <article className="mx-auto max-w-3xl space-y-6 px-5 py-14 text-secondary">
        <h1 className="text-3xl font-extrabold">Privacy and website terms</h1>
        <h2 className="text-xl font-bold">Website enquiries</h2>
        <p>
          Our website helps customers learn about building materials and contact our shop. When you
          choose to send an enquiry through WhatsApp, email or telephone, the information you share
          is used to respond to your enquiry. Do not send sensitive personal information in a
          quotation request.
        </p>
        <h2 className="text-xl font-bold">Third-party services</h2>
        <p>
          The website uses hosting and media services. Google Maps and Google reviews may display
          information supplied by Google. These services may process technical information such as
          IP addresses. Google Maps content is subject to the{" "}
          <a
            className="underline"
            href="https://www.google.com/intl/en/policies/privacy/"
            target="_blank"
            rel="noreferrer"
          >
            Google Privacy Policy
          </a>{" "}
          and the{" "}
          <a
            className="underline"
            href="https://www.google.com/intl/en/policies/terms/"
            target="_blank"
            rel="noreferrer"
          >
            Google Terms of Service
          </a>
          , including the{" "}
          <a
            className="underline"
            href="https://maps.google.com/help/terms_maps/"
            target="_blank"
            rel="noreferrer"
          >
            Google Maps additional terms
          </a>
          . Review content is requested live and not saved in our database.
        </p>
        <h2 className="text-xl font-bold">Website terms</h2>
        <p>
          Product images and descriptions are for information. Contact Arpit Traders to confirm
          stock, specifications, current prices and delivery conditions before purchasing. Links to
          other services are provided for convenience; their own terms apply.
        </p>
        <h2 className="text-xl font-bold">Contact</h2>
        <p>
          For questions about these terms or privacy, email{" "}
          <a className="underline" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          .
        </p>
      </article>
    </SiteLayout>
  );
}
