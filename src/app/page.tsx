import { AppPortal } from "@/components/AppPortal";

export default function HomePage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://risxportal.in";
  const whatsappUrl =
    process.env.NEXT_PUBLIC_WHATSAPP_URL || "https://wa.me/14434431135";
  const telegramUrl =
    process.env.NEXT_PUBLIC_TELEGRAM_URL || "https://t.me/risxplugger";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "RISX Portal",
        url: siteUrl,
        description:
          "Digital and social media services including account recovery, security setup, creator support, and online order tracking.",
        sameAs: [telegramUrl, whatsappUrl],
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer support",
            telephone: "+14434431135",
            url: whatsappUrl,
            availableLanguage: ["English", "Hindi"],
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: "RISX Portal",
        url: siteUrl,
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <AppPortal whatsappUrl={whatsappUrl} telegramUrl={telegramUrl} />
    </>
  );
}
