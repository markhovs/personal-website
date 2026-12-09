import { describe, expect, it } from 'vitest';

import degrees from '@/data/resume/degrees';
import work from '@/data/resume/work';

// Job and degree links are printed as text, so they need destinations that
// still mean something on paper.
describe('resume link data', () => {
  it('gives every company and school a lasting absolute URL', () => {
    for (const link of [
      ...work.flatMap((job) => (job.url ? [job.url] : [])),
      ...degrees.map((degree) => degree.link),
    ]) {
      const url = new URL(link);

      expect(['http:', 'https:']).toContain(url.protocol);
      expect(url.hostname).not.toBe('');
      // A `jsessionid` is bound to a server session that has expired.
      expect(link.toLowerCase()).not.toContain('jsessionid');
    }
  });
});
