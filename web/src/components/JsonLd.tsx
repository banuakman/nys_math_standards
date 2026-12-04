import { validateJsonLd, type JsonLdDoc } from '@/lib/seo';

/** One JSON-LD block. Throws during the build if the block is invalid. */
export function JsonLd({ doc }: { doc: JsonLdDoc }) {
  const errors = validateJsonLd(doc);
  if (errors.length) throw new Error(`Invalid JSON-LD: ${errors.join('; ')}`);
  // Escape "<" so the JSON can never close the script element.
  const json = JSON.stringify(doc).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
