import { SOURCE_REPOSITORY } from '@/lib/source-repository';
import { formatDate } from '@/lib/utils';
import { countSourceLines } from '../../lib/loc';
import Table from './Table';

const REPOSITORY = `https://github.com/${SOURCE_REPOSITORY}`;

/** The locale is pinned so a published figure cannot depend on the build host. */
function formatCount(count: number): string {
  return count.toLocaleString('en-US');
}

/**
 * Site statistics are fully server-rendered and add no client JavaScript.
 *
 * Mark's own selection: when the site last changed, what powers it, and two
 * for fun. GitHub's stars, watchers, and forks are left out on purpose.
 *
 * "Last updated" is the build date, read in UTC: every push to `main`
 * rebuilds and redeploys, so the build is when the site last changed, and no
 * network request can fail it.
 */
export default function SiteStats({
  builtAt = new Date(),
}: {
  builtAt?: Date;
}) {
  return (
    <Table
      data={[
        {
          label: 'Last updated',
          value: formatDate(builtAt.toISOString().slice(0, 10)),
          link: `${REPOSITORY}/commits`,
          linkLabel: 'commits',
        },
        {
          label: 'Lines of TypeScript powering this site',
          value: formatCount(countSourceLines()),
          link: REPOSITORY,
          linkLabel: 'on GitHub',
        },
        // Lint runs on every pull request and blocks the merge.
        { label: 'Number of linter warnings', value: '0' },
        { label: 'Future passions queued on my Notion list', value: '47' },
      ]}
    />
  );
}
