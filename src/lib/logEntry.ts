/**
 * Temporal markers at the head of a log entry.
 *
 * The history and travel lists are written as a record — "At 7, I discovered
 * …", "In 2016, I visited …", "We subscribed to AOL in 1995" — so the marker is
 * already in the prose. Lifting it into the gutter is what turns a bulleted
 * list into a log; inventing one would not be.
 *
 * Markers repeat only what the entry actually says. A year does not establish
 * an exact age without the event date, and an age can span two calendar years,
 * so deriving either value would add precision the source does not contain.
 */

/** A plausible four-digit year; the surrounding patterns supply date context. */
const YEAR_PATTERN = /(?:1[89]|20)\d{2}/;

interface LogMarker {
  /** Explicit age or age range, e.g. "Age 7". */
  age?: string;
  /** Explicit year or year range. */
  year?: string;
  /**
   * The entry text to render. The marker is removed only when it was a leading
   * phrase that can be dropped and still leave a sentence behind; a marker
   * embedded in the prose is annotated where it stands.
   */
  rest: string;
}

/**
 * Markers that open the entry and can be lifted out of it, leaving a sentence.
 * Ordered: the range patterns must be tried before the bare age.
 */
const LEADING_PATTERNS: Array<{
  pattern: RegExp;
  read: (match: RegExpMatchArray) => Pick<LogMarker, 'age' | 'year'>;
}> = [
  // "At 14 - 17, I played a lot of video games." / "14 - 17, I played …"
  // This fork also reads "At 15 and 16, …" and "At 15 to 16, …".
  {
    pattern: /^(?:At\s+)?(\d{1,2})\s*(?:[-–—]|\band\b|\bto\b)\s*(\d{1,2}),\s+/i,
    read: (m) => ({ age: `Age ${m[1]}–${m[2]}` }),
  },
  // "At 7, I discovered the mini-games hidden in Microsoft Office."
  // This fork also lifts "At 7 I got my own computer", with no comma.
  {
    pattern: /^At\s+(\d{1,2}),?\s+(?=[A-Z])/i,
    read: (m) => ({ age: `Age ${m[1]}` }),
  },
  // "When I was 12, I set the all-time high record at my local laser tag …"
  {
    pattern: /^When\s+I\s+was\s+(\d{1,2}),\s+/i,
    read: (m) => ({ age: `Age ${m[1]}` }),
  },
  // "I was 11 when I built my first Tesla Coil …"
  {
    pattern: /^I\s+was\s+(\d{1,2})\s+when\s+/i,
    read: (m) => ({ age: `Age ${m[1]}` }),
  },
  // "In 2016, I visited Canada …"
  // Qualified dates such as "In the summer of 1996" stay in the prose so the
  // qualifier is not discarded; INLINE_YEAR still annotates the entry.
  {
    pattern: new RegExp(`^In\\s+(${YEAR_PATTERN.source}),\\s+`, 'i'),
    read: (m) => ({ year: m[1] }),
  },
];

/**
 * Markers the sentence is built around, which cannot be lifted without
 * rewriting it: "…in my bedroom in 1993 when I was 3", "…to AOL in 1995".
 * Both are anchored to a preposition or to "I was" so that stray numbers such
 * as "approximately 50 countries" and model names such as "Tandy 2000" are not
 * read as dates.
 *
 * "I was" is followed by plenty of numbers that are not ages — "I was 6 months
 * into it", "I was 1 of 3 founders", "I was 50 miles out" — so the age is
 * rejected when a measure noun or a second number follows it. The gutter is
 * left empty in those cases, which is the fallback an unmarked entry already
 * gets; inventing "Age 6" from "6 months" would be exactly the fabricated
 * precision these patterns exist to avoid.
 */
const INLINE_YEAR = new RegExp(
  `\\b(?:in|of|since|during|by)\\s+(${YEAR_PATTERN.source})\\b`,
  'i',
);
const INLINE_AGE =
  /\b(?:when\s+I\s+was|I\s+was|at\s+the\s+age\s+of)\s+(\d{1,2})\b(?!\s*[-–—]?\s*\d|\s+(?:months?|weeks?|days?|hours?|minutes?|seconds?|miles?|kilometers?|blocks?|of\b|percent\b))/i;

/**
 * The opening sentence, which is where a marker belongs. Scanning the whole
 * entry would let a year mentioned three sentences later date the entry.
 */
function openingSentence(text: string) {
  const end = text.search(/[.!?]\s/);
  return end === -1 ? text : text.slice(0, end + 1);
}

/** Spelled-out ages, for openings such as "Six was also when …". */
const AGE_WORDS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
};

/**
 * Markers this fork reads but never lifts, because the wording carries
 * meaning the gutter cannot: "Around 14," is approximate (the gutter says
 * "~14"), and "Six was also when …" is built around its number.
 */
const KEPT_LEADING: Array<{
  pattern: RegExp;
  read: (match: RegExpMatchArray) => string | undefined;
}> = [
  {
    pattern: /^(?:Around|About|Roughly)\s+(\d{1,2}),\s+/i,
    read: (m) => `Age ~${m[1]}`,
  },
  {
    pattern: /^([A-Za-z]+)\s+was\s+(?:also\s+)?(?:when|the\s+year)\b/i,
    read: (m) => {
      const age = AGE_WORDS[m[1].toLowerCase()];
      return age ? `Age ${age}` : undefined;
    },
  },
];

/**
 * An age stated anywhere in the entry with "at" or "by": "bilingual by age
 * 2", "beat it cover to cover at 6", "a competition at 21". This fork's
 * history mentions ages mid-entry, so ages (unlike years) are read past the
 * opening sentence; the first one dates the entry. A clock time ("at 6:30"),
 * a measure ("at 50 miles"), or a second number ("at 3x3", "at 6 - 7") is not
 * an age.
 */
const ANYWHERE_AGE =
  /\b(?:at|by)\s+(?:the\s+)?(?:age\s+(?:of\s+)?)?(\d{1,2})\b(?![:.,]?\d|\s*[-–—x×]\s*\d|\s*(?:%|am\b|pm\b|o'clock|months?|weeks?|days?|hours?|minutes?|seconds?|miles?|kilometers?|km\b|blocks?|percent\b|degrees?|of\b))/i;

/**
 * This fork: a year set off by commas (", in 2019,") is written as a date for
 * the entry, so it counts anywhere, unlike a year that merely appears in a
 * later sentence ("I bought it in 1998.").
 */
const SET_OFF_YEAR = new RegExp(`,\\s+in\\s+(${YEAR_PATTERN.source}),`, 'i');

/**
 * Splits a temporal marker off a log entry, or reads one out of its prose.
 *
 * Returns `null` when the entry carries no marker at all. Those entries keep
 * their full text with an empty gutter rather than being reworded to fit the
 * pattern.
 */
export function extractLogMarker(text: string): LogMarker | null {
  for (const { pattern, read } of LEADING_PATTERNS) {
    const match = text.match(pattern);

    if (match) {
      const rest = text.slice(match[0].length);

      // A marker with nothing left after it is a false positive.
      if (rest.trim() === '') {
        return null;
      }

      // The remainder opens mid-sentence once the marker is gone.
      return {
        ...read(match),
        rest: rest.charAt(0).toUpperCase() + rest.slice(1),
      };
    }
  }

  for (const { pattern, read } of KEPT_LEADING) {
    const match = text.match(pattern);
    const age = match ? read(match) : undefined;
    if (age) return { age, rest: text };
  }

  const opening = openingSentence(text);
  const year = opening.match(INLINE_YEAR) ?? text.match(SET_OFF_YEAR);
  const anywhere = text.match(ANYWHERE_AGE);
  // As with a lifted marker, a phrase with no sentence around it is not one.
  const standsAlone =
    anywhere && text.replace(anywhere[0], '').replace(/[\s,.;:]/g, '') === '';
  const age = opening.match(INLINE_AGE) ?? (standsAlone ? null : anywhere);

  if (!year && !age) {
    return null;
  }

  // Nothing is lifted here, so the sentence keeps every word it had.
  return {
    ...(age ? { age: `Age ${age[1]}` } : {}),
    ...(year ? { year: year[1] } : {}),
    rest: text,
  };
}
