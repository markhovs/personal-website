import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import HomePage from '../page';

vi.mock('@/lib/writing', () => ({
  getWritingItems: () => [
    {
      title: 'Local essay',
      url: '/writing/local/',
      date: '2026-07-30',
      description: '',
      isExternal: false,
      source: 'On this site',
    },
    {
      title: 'Remote article',
      url: 'https://example.com/',
      date: '2026-03-10',
      description: '',
      isExternal: true,
      source: 'Elsewhere',
    },
    {
      title: 'Third piece',
      url: '/writing/third/',
      date: '2026-01-05',
      description: '',
      isExternal: false,
      source: 'On this site',
    },
  ],
}));

// ↗ means a link leaves the site in a new tab; on-site links carry → or nothing.
describe('homepage arrows', () => {
  it('follow the destination', () => {
    render(<HomePage />);
    const text = (name: RegExp) =>
      screen.getByRole('link', { name }).textContent;

    expect(text(/Local essay/)).toMatch(/→$/);
    expect(text(/Remote article/)).toMatch(/↗ \(opens in a new tab\)$/);
  });
});

describe('homepage writing section', () => {
  it('shows once there are three dated pieces', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', { name: /Notes & essays/ }),
    ).toBeInTheDocument();
  });

  it('stays hidden with fewer', async () => {
    vi.resetModules();
    vi.doMock('@/lib/writing', () => ({
      getWritingItems: () => [
        {
          title: 'Only post',
          url: '/writing/only/',
          date: '2026-06-28',
          description: '',
          isExternal: false,
          source: 'On this site',
        },
      ],
    }));
    try {
      const { default: Page } = await import('../page');
      render(<Page />);

      expect(
        screen.queryByRole('heading', { name: /Notes & essays/ }),
      ).toBeNull();
    } finally {
      vi.doUnmock('@/lib/writing');
      vi.resetModules();
    }
  });
});
