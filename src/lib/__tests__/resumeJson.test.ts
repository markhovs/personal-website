import { describe, expect, it } from 'vitest';

import awards from '@/data/resume/awards';
import certifications from '@/data/resume/certifications';
import degrees from '@/data/resume/degrees';
import volunteering from '@/data/resume/volunteering';
import work from '@/data/resume/work';
import { buildJsonResume, toPlainText } from '@/lib/resumeJson';

const resume = buildJsonResume();

describe('toPlainText', () => {
  it.each([
    ['one\n    two\n\n  three ', 'one two three'],
    // A raw anchor whose title holds a `>` that a tag pattern reads as the
    // tag's end.
    ['see <a href="https://example.com" title="a > b">B</a>', 'see B'],
    ['a note<!-- not for readers --> ends', 'a note ends'],
    ['typed as vector<int> here', 'typed as vector<int> here'],
    // Markup goes; the prose around it stays as written.
    ['See [docs](https://example.com).', 'See docs.'],
    ['first  \nsecond', 'first second'],
  ])('flattens %s', (input, expected) => {
    expect(toPlainText(input)).toBe(expected);
  });

  it('leaves comparisons and generics alone', () => {
    // The same literal is the positive case in
    // `scripts/__tests__/verify-export.test.ts`: what this conversion keeps, the
    // export gate has to accept.
    const text = 'latency < 50ms and throughput > 1k with Map<string, number>';

    expect(toPlainText(text)).toBe(text);
  });
});

describe('json resume document', () => {
  // The page says which role runs alongside the main one, and so does this.
  it('marks the part-time role as one', () => {
    expect(
      resume.work
        .filter((position) => position.commitment === 'part-time')
        .map((position) => position.name),
    ).toEqual(
      work
        .filter((position) => position.commitment === 'part-time')
        .map((position) => position.name),
    );
    expect(
      resume.work.some((position) => position.commitment === 'part-time'),
    ).toBe(true);
  });

  it('splits the degree string into studyType and area', () => {
    expect(resume.education[0]).toMatchObject({
      institution: degrees[0].school,
      studyType: 'M.S.',
      area: 'Management',
      endDate: String(degrees[0].year),
    });
  });

  // One work item per role, as JSON Resume models a promotion.
  it('lists every role, including earlier ones at the same employer', () => {
    expect(resume.work).toHaveLength(work.length);
  });

  it('carries the awards, certificates and volunteering the page shows', () => {
    expect(resume.awards.map((award) => award.title)).toEqual(
      awards.map((award) => award.title),
    );
    expect(resume.certificates.map((item) => item.name)).toEqual(
      certifications.map((item) => item.title),
    );
    expect(resume.volunteer).toHaveLength(volunteering.length);
  });

  it('reads volunteering date ranges as years, leaving Present open', () => {
    const open = volunteering.findIndex((item) =>
      item.daterange.includes('Present'),
    );
    expect(open).toBeGreaterThanOrEqual(0);
    expect(resume.volunteer[open].startDate).toMatch(/^\d{4}$/);
    expect(resume.volunteer[open]).not.toHaveProperty('endDate');
  });
});
