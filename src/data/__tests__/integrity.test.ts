import { describe, expect, it } from 'vitest';

import awards from '../resume/awards';
import certifications from '../resume/certifications';
import { skills } from '../resume/skills';
import work from '../resume/work';

const unique = (values: readonly unknown[]) =>
  new Set(values).size === values.length;

describe('data the site publishes', () => {
  it('has no duplicate entries', () => {
    expect(unique(skills.map((skill) => skill.title))).toBe(true);
    expect(unique(awards.map((award) => award.title))).toBe(true);
    expect(
      unique(certifications.map((item) => `${item.title}|${item.issuer}`)),
    ).toBe(true);
    // Roles at one employer render as one timeline keyed by position.
    expect(unique(work.map((job) => `${job.name}|${job.position}`))).toBe(true);
  });

  // A skill with no category belongs to no group, so the résumé would drop it.
  it('files every skill under at least one category', () => {
    for (const skill of skills) {
      expect(skill.category.length).toBeGreaterThan(0);
    }
  });
});
