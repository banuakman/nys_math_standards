import { Cluster, Divider, Link, Page } from '@qb/design-system';
import { siteConfig } from '@/site.config';

/** Page header pattern (design-system/docs/patterns.md). */
export function SiteHeader() {
  return (
    <header>
      <Page as="div" gap="md">
        <Cluster justify="space-between" gap="lg">
          <Link href="/">{siteConfig.name}</Link>
          <nav aria-label="Site">
            <Cluster as="ul" gap="lg">
              <li>
                <Link href="/">Standards</Link>
              </li>
              <li>
                <Link href="/former/">Former standards</Link>
              </li>
              <li>
                <Link href="/about/">About the data</Link>
              </li>
            </Cluster>
          </nav>
        </Cluster>
      </Page>
      <Divider />
    </header>
  );
}
