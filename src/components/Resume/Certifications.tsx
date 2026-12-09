import type { Certification } from '@/data/resume/certifications';
import { smartQuotes } from '@/lib/typography';

export default function Certifications({ data }: { data: Certification[] }) {
  return (
    <div className="certifications">
      <div className="section-header">
        <h2 className="section-heading">Certifications &amp; trainings</h2>
      </div>
      {data.map((cert) => (
        <article
          className="degree-container"
          key={`${cert.title}-${cert.issuer}`}
        >
          <header>
            <h3 className="degree">
              {cert.link ? (
                <a href={cert.link}>{smartQuotes(cert.title)}</a>
              ) : (
                smartQuotes(cert.title)
              )}
            </h3>
            <p className="school">
              {smartQuotes(cert.issuer)},{' '}
              <time dateTime={cert.year}>{cert.year}</time>
            </p>
          </header>
        </article>
      ))}
    </div>
  );
}
