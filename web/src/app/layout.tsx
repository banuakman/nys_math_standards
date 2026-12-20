import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/inter';
import { PrintRegion } from '@qb/design-system';
import '@qb/design-system/tokens.css';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { absoluteUrl, siteConfig } from '@/site.config';

export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl('/')),
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
  description: siteConfig.tagline,
  robots: siteConfig.indexable ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PrintRegion print="hide">
          <SiteHeader />
        </PrintRegion>
        {children}
      </body>
    </html>
  );
}
