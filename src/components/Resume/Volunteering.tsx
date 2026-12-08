import type { VolunteeringItem } from '@/data/resume/volunteering';
import { smartQuotes } from '@/lib/typography';

export default function Volunteering({ data }: { data: VolunteeringItem[] }) {
  return (
    <div className="volunteering">
      <div className="section-header">
        <h2 className="section-heading">Volunteering &amp; leadership</h2>
      </div>
      {data.map((item) => (
        <article className="degree-container" key={`${item.org}-${item.role}`}>
          <header>
            <h3 className="degree">{smartQuotes(item.role)}</h3>
            <p className="school">
              {item.url ? (
                <a href={item.url}>{smartQuotes(item.org)}</a>
              ) : (
                smartQuotes(item.org)
              )}
              , <span>{item.daterange}</span>
            </p>
          </header>
          {item.summary ? (
            <p className="summary">{smartQuotes(item.summary)}</p>
          ) : null}
        </article>
      ))}
    </div>
  );
}
