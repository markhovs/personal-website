import type { Award } from '@/data/resume/awards';
import { smartQuotes } from '@/lib/typography';

export default function Awards({ data }: { data: Award[] }) {
  return (
    <div className="awards">
      <div className="section-header">
        <h2 className="section-heading">Awards</h2>
      </div>
      {data.map((award) => (
        <article
          className="degree-container"
          key={`${award.title}-${award.event}`}
        >
          <header>
            <h3 className="degree">
              {award.url ? (
                <a href={award.url}>{smartQuotes(award.title)}</a>
              ) : (
                smartQuotes(award.title)
              )}
            </h3>
            <p className="school">
              {smartQuotes(award.event)},{' '}
              <time dateTime={award.year}>{award.year}</time>
            </p>
          </header>
          {award.description ? (
            <p className="summary">{smartQuotes(award.description)}</p>
          ) : null}
        </article>
      ))}
    </div>
  );
}
