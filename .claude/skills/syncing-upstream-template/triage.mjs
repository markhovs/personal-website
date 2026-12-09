#!/usr/bin/env node
/**
 * Read-only survey of what syncing upstream (mldangelo/personal-site) would
 * bring. Fetches `upstream`, then reports; it never merges, checks out, or
 * writes. Run from the repository root:
 *
 *   node .claude/skills/syncing-upstream-template/triage.mjs [ours-ref]
 *
 * `ours-ref` defaults to `main`; pass another ref to survey from a branch or
 * from an older commit.
 */
import { execFileSync } from 'node:child_process';

const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 << 20 }).trim();
const lines = (out) => (out ? out.split('\n').filter(Boolean) : []);

/** Paths where upstream keeps its author's own content, never ours to take. */
const PERSONAL = [
  'content/writing/',
  'public/images/',
  'public/og/',
  'src/data/',
];
const isPersonal = (path) => PERSONAL.some((prefix) => path.startsWith(prefix));
const isTest = (path) => /__tests__\/|\.test\.[cm]?[jt]sx?$/.test(path);
const isDeps = (path) =>
  path === 'package.json' || path === 'package-lock.json';

function section(title, items, empty = 'none') {
  console.log(`\n## ${title}`);
  if (items.length === 0) console.log(`  ${empty}`);
  for (const item of items) console.log(`  ${item}`);
}

const ours = process.argv[2] ?? 'main';

git('fetch', '--quiet', 'upstream');

const base = git('merge-base', ours, 'upstream/main');
const [ahead, behind] = git(
  'rev-list',
  '--left-right',
  '--count',
  `${ours}...upstream/main`,
).split(/\s+/);
const latest = git('log', '-1', '--format=%cs %s', 'upstream/main');

console.log('# Upstream sync triage');
console.log(`${ours} is ${ahead} ahead, ${behind} behind upstream/main`);
console.log(`merge base ${base.slice(0, 8)}; upstream latest: ${latest}`);

if (behind === '0') {
  console.log('\nNothing to sync.');
  process.exit(0);
}

const real = lines(
  git(
    'log',
    '--reverse',
    '--format=%h %cs %s',
    `${ours}..upstream/main`,
    '--',
    '.',
    ':(exclude)package.json',
    ':(exclude)package-lock.json',
  ),
);
section(
  `Upstream commits that are not dependency bumps (${real.length})`,
  real,
  'none: dependency bumps only; our own update PRs already cover these',
);

const changed = lines(git('diff', '--name-status', base, 'upstream/main')).map(
  (line) => {
    const [status, ...paths] = line.split('\t');
    return { status: status[0], path: paths.at(-1) };
  },
);

const routes = changed
  .filter(({ path }) => /^app\/.+\/(page|route)\.tsx?$/.test(path))
  .filter(({ status }) => status === 'A' || status === 'D')
  .map(
    ({ status, path }) => `${status === 'A' ? 'added  ' : 'removed'} ${path}`,
  );
section(
  'Pages and routes upstream added or removed (decide each with Mark)',
  routes,
);

const navChanged = changed.some(({ path }) => path === 'src/data/routes.ts');
if (navChanged) {
  console.log(
    '\n  src/data/routes.ts changed upstream: check nav entries and `primary` flags against AGENTS.md "This Fork".',
  );
}

const sneaking = changed
  .filter(
    ({ status, path }) => status === 'A' && isPersonal(path) && !isTest(path),
  )
  .map(({ path }) => path);
section(
  "Upstream content a merge would ADD without a conflict (delete, or fill with Mark's)",
  sneaking,
);

const conflicts = lines(
  (() => {
    try {
      return git(
        'merge-tree',
        '--write-tree',
        '--name-only',
        '--no-messages',
        ours,
        'upstream/main',
      );
    } catch (error) {
      // merge-tree exits 1 when there are conflicts; its stdout is the report.
      return String(error.stdout ?? '');
    }
  })(),
)
  .slice(1)
  .filter((line) => !/^[0-9a-f]{40}$/.test(line));

const groups = { personal: [], tests: [], deps: [], engine: [] };
for (const path of conflicts) {
  if (isDeps(path)) groups.deps.push(path);
  else if (isTest(path)) groups.tests.push(path);
  else if (isPersonal(path)) groups.personal.push(path);
  else groups.engine.push(path);
}
console.log(`\n## Dry-run merge conflicts (${conflicts.length})`);
section(
  '  ours: our content or data, adapted to any new shape',
  groups.personal,
);
section('  theirs, then re-apply our customization', groups.engine);
section('  tests: retarget to our data', groups.tests);
section(
  '  deps: theirs + our name/homepage/repository, then bump to latest',
  groups.deps,
);

const deletedHere = lines(
  git('diff', '--name-only', '--diff-filter=D', base, ours),
);
const touchedThere = new Set(
  changed.filter(({ status }) => status !== 'D').map(({ path }) => path),
);
section(
  'Files we deleted that upstream changed (keep deleted unless a decision changes)',
  deletedHere.filter((path) => touchedThere.has(path)),
);
