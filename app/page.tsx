import type { Metadata } from 'next';
import Link from 'next/link';

import { SchemaGraph } from '@/components/Schema';
import Hero from '@/components/Template/Hero';
import PageWrapper from '@/components/Template/PageWrapper';
import { HOME_URL, profilePageNode } from '@/lib/schema';
import { smartQuotes } from '@/lib/typography';
import {
  AUTHOR_NAME,
  formatDate,
  SITE_DESCRIPTION,
  SITE_URL,
} from '@/lib/utils';
import { getWritingItems } from '@/lib/writing';

export const metadata: Metadata = {
  description: SITE_DESCRIPTION,
  // The homepage builds its openGraph in the root layout, so it only needs
  // the canonical here. `trailingSlash: true` makes `/` the canonical form.
  alternates: { canonical: `${SITE_URL}/` },
};

/**
 * "Notes & essays" stays off the homepage until there is enough writing to
 * fill it. With one post the section read as a stub under the hero, so it was
 * hidden on purpose (Dec 2026); /writing/ and the nav link still list every
 * post. It returns on its own once this many dated pieces exist: add posts to
 * content/writing/ or links to src/data/writing.ts. Lower the number to bring
 * it back sooner; 0 always shows it.
 */
const HOME_WRITING_MIN = 3;

export default function HomePage() {
  const recentWriting = getWritingItems()
    .filter((item) => item.date)
    .slice(0, 3);
  const showWriting = recentWriting.length >= HOME_WRITING_MIN;

  return (
    <PageWrapper>
      <SchemaGraph
        nodes={[profilePageNode({ url: HOME_URL, name: AUTHOR_NAME })]}
      />
      <Hero />
      {showWriting ? (
        <section className="home-writing" aria-labelledby="home-writing-title">
          <div className="home-writing-header">
            <h2 id="home-writing-title" className="section-heading">
              Notes &amp; essays
            </h2>
            <Link href="/writing/" className="home-writing-all">
              All writing <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="home-writing-list">
            {recentWriting.map((item) => {
              const content = (
                <>
                  <span className="home-writing-meta">
                    {formatDate(item.date)} · {item.source}
                  </span>
                  <div className="home-writing-copy">
                    <h3>{smartQuotes(item.title)}</h3>
                  </div>
                  <span className="home-writing-arrow" aria-hidden="true">
                    {item.isExternal ? '↗' : '→'}
                  </span>
                </>
              );

              return item.isExternal ? (
                <a
                  key={item.url}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="home-writing-item"
                >
                  {content}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <Link
                  key={item.url}
                  href={item.url}
                  className="home-writing-item"
                >
                  {content}
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </PageWrapper>
  );
}
