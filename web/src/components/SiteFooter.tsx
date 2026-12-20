import { Link, Page, Stack } from '@qb/design-system';
import type { ReactNode } from 'react';
import { siteConfig } from '@/site.config';
import { longDate } from '@/lib/format';

export interface FooterSource {
  href: string;
  label: string;
}

/** Page footer pattern (design-system/docs/patterns.md): sources, last updated, disclaimer. */
export function SiteFooter({ sources, dataBuilt, children }: { sources: FooterSource[]; dataBuilt: string; children?: ReactNode }) {
  return (
    <footer>
      <Page as="div" gap="md">
        <Stack gap="sm">
          <p>Sources for this page:</p>
          <Stack as="ul" gap="xs">
            {sources.map((s) => (
              <li key={s.href}>
                <Link href={s.href} external>
                  {s.label}
                </Link>
              </li>
            ))}
          </Stack>
          {children}
          <p>
            Data last updated <time dateTime={dataBuilt}>{longDate(dataBuilt)}</time>.
          </p>
          <p>
            {siteConfig.privateBuild
              ? 'This site is not affiliated with or endorsed by the New York State Education Department (NYSED). The questions and test PDFs belong to NYSED. This private copy shows images of released questions to invited reviewers only; it is not public.'
              : 'This site is not affiliated with or endorsed by the New York State Education Department (NYSED). The questions and test PDFs belong to NYSED; this site links to them and does not host them.'}
          </p>
        </Stack>
      </Page>
    </footer>
  );
}
