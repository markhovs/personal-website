import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import Site from '../../Stats/Site';

/** The value as a sighted reader sees it, without a link's hidden name. */
function valueFor(label: string) {
  const cell = screen
    .getByText(label)
    .closest('tr')
    ?.querySelector('td')
    ?.cloneNode(true) as HTMLElement | undefined;
  for (const hidden of cell?.querySelectorAll('.sr-only') ?? []) {
    hidden.remove();
  }
  return cell?.textContent;
}

describe('Site', () => {
  it('shows only the rows Mark chose, in order', () => {
    const { container } = render(
      <Site builtAt={new Date('2026-12-09T12:00:00Z')} />,
    );

    expect(
      [...container.querySelectorAll('tbody th')].map((th) => th.textContent),
    ).toEqual([
      'Last updated',
      'Lines of TypeScript powering this site',
      'Number of linter warnings',
      'Future passions queued on my Notion list',
    ]);
  });

  it('dates the site by its build, in UTC', () => {
    render(<Site builtAt={new Date('2026-12-09T23:30:00Z')} />);

    expect(valueFor('Last updated')).toBe('December 9, 2026');
  });

  it('counts the TypeScript rather than typing it', () => {
    render(<Site />);

    expect(
      Number(
        valueFor('Lines of TypeScript powering this site')?.replaceAll(',', ''),
      ),
    ).toBeGreaterThan(1000);
  });

  it('leaves out the GitHub counts', () => {
    render(<Site />);

    expect(screen.queryByText(/stars|watchers|forks/i)).toBeNull();
  });
});
