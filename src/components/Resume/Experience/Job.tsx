import { DateSpan } from '@/components/Projects/DateRange';
import type { Position } from '@/data/resume/work';
import { type DateInput, formatDuration, monthsBetween } from '@/lib/career';
import { publishedMarkdown } from '@/lib/published-markdown.mjs';
import { smartQuotes } from '@/lib/typography';

import JobSummary from './JobSummary';

/**
 * Where a role sits on the timeline spine. A tier is a step in type size and
 * spacing; the typeface, its weight, and the ink are the same at all three.
 */
export type JobTier = 'lead' | 'primary' | 'early';

interface JobProps {
  /** The newest role at this employer; it carries the shared copy. */
  data: Position;
  /** Earlier roles at the same employer, newest first: a promotion timeline. */
  earlier?: Position[];
  tier?: JobTier;
  /** Instant an ongoing role is measured to; the parent owns the clock read. */
  now: DateInput;
}

export default function Job({
  data,
  earlier = [],
  tier = 'primary',
  now,
}: JobProps) {
  const { name, position, url, endDate, commitment, summary, highlights } =
    data;
  const roles = [data, ...earlier];
  // The tenure at the employer runs from the first role to the newest's end.
  const since = roles[roles.length - 1].startDate;
  const isCurrent = !endDate;
  const months = monthsBetween(since, endDate ?? now);
  // An ongoing tenure is a build-time floor, but "<1 mo" is already an upper bound.
  const hedged = isCurrent && months >= 1;
  const duration = `${formatDuration(months)}${hedged ? '+' : ''}`;
  const durationLong = `${formatDuration(months, true)}${hedged ? ' or more' : ''}`;

  return (
    <article
      className={`jobs-container jobs-container--${tier}${
        isCurrent ? ' jobs-container--current' : ''
      }`}
    >
      <p className="daterange">
        {/* The tick on the spine. It lives in the date line so that it is
            placed against the line it marks, in both layouts and at every
            tier, instead of at an offset measured from the entry. */}
        <span className="job-marker" aria-hidden="true" />
        <DateSpan date={since} endDate={endDate} ongoing />
        <span className="daterange-duration">
          <span aria-hidden="true">{duration}</span>
          <span className="sr-only">Duration: {durationLong}</span>
        </span>
      </p>

      <div className="job-body">
        <header>
          <h3>
            {url ? (
              <a href={url} className="job-company">
                {smartQuotes(name)}
              </a>
            ) : (
              <span className="job-company">{smartQuotes(name)}</span>
            )}
            {/* Only layout separates the two, so a screen reader needs the comma. */}
            <span className="sr-only">, </span>
            {/* A side role overlaps the main one on the timeline, so it
                says that it is one. */}
            {roles.length === 1 ? (
              <span className="job-position">
                {smartQuotes(position)}
                {commitment === 'part-time' ? ', part-time' : null}
              </span>
            ) : null}
          </h3>
          {roles.length > 1 ? (
            <ol className="job-roles" aria-label={`Roles at ${name}`}>
              {roles.map((role) => (
                <li className="job-role" key={role.position}>
                  <span className="job-position">
                    {smartQuotes(role.position)}
                  </span>
                  <span className="job-role-dates">
                    <DateSpan
                      date={role.startDate}
                      endDate={role.endDate}
                      ongoing
                    />
                  </span>
                </li>
              ))}
            </ol>
          ) : null}
        </header>
        {summary ? <JobSummary summary={publishedMarkdown(summary)} /> : null}
        {highlights ? (
          <ul className="points">
            {highlights.map((highlight) => (
              <li key={highlight}>{smartQuotes(highlight)}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
