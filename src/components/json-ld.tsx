import type { Locale } from "@/lib/i18n";
import {
  companyCode,
  contactEmail,
  getSiteUrl,
  heroImage,
  logoPath,
  organizationSameAs,
  phoneHref,
  postalCode,
  vatId,
} from "@/lib/site";

export function JsonLd({
  lang,
  description,
}: {
  lang: Locale;
  description: string;
}) {
  const site = getSiteUrl();
  const organizationId = `${site}/#organization`;
  const url = `${site}/${lang}`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["AutoPartsStore", "Organization"],
        "@id": organizationId,
        name: "Bratas",
        legalName: "UAB Bratas",
        alternateName: ["UAB Bratas", "Bratas, UAB"],
        url,
        description,
        inLanguage: lang,
        image: `${site}${heroImage}`,
        logo: `${site}${logoPath}`,
        telephone: phoneHref.replace("tel:", ""),
        email: contactEmail,
        currenciesAccepted: "EUR",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Šlamų k. 1B-1",
          addressLocality: "Šlamai",
          addressRegion: "Pasvalio r.",
          postalCode,
          addressCountry: "LT",
        },
        identifier: {
          "@type": "PropertyValue",
          propertyID: "company code",
          value: companyCode,
        },
        vatID: vatId,
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
            ],
            opens: "07:00",
            closes: "16:00",
          },
        ],
        areaServed: {
          "@type": "AdministrativeArea",
          name: "European Union",
        },
        sameAs: [...organizationSameAs],
      },
      {
        "@type": "WebSite",
        "@id": `${site}/#website`,
        name: "Bratas",
        url,
        inLanguage: lang,
        publisher: { "@id": organizationId },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
