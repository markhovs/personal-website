import { describe, expect, it } from 'vitest';

import { aboutMarkdown } from '@/data/about';
import { extractLogMarker } from '../logEntry';

/** Bullets of one about-page section, as authored. */
function sectionEntries(title: string) {
  const body = aboutMarkdown.split(`# ${title}\n`)[1]?.split('\n# ')[0] ?? '';

  return body
    .split('\n')
    .filter((line) => line.startsWith('- '))
    .map((line) => line.slice(2));
}

const LIFTED = 'I played a lot of video games.';

describe('extractLogMarker', () => {
  it.each([
    ['At 7, I played a lot of video games.', { age: 'Age 7' }],
    ['At 14 - 17, I played a lot of video games.', { age: 'Age 14–17' }],
    ['14 - 17, I played a lot of video games.', { age: 'Age 14–17' }],
    ['At 14–17, I played a lot of video games.', { age: 'Age 14–17' }],
    ['When I was 12, I played a lot of video games.', { age: 'Age 12' }],
    ['I was 11 when I played a lot of video games.', { age: 'Age 11' }],
    ['In 2016, I played a lot of video games.', { year: '2016' }],
  ])('lifts the marker and invents no counterpart: %s', (text, marker) => {
    expect(extractLogMarker(text)).toEqual({ ...marker, rest: LIFTED });
  });

  it('recapitalises the remainder, which now opens the sentence', () => {
    expect(extractLogMarker('At 20, co-authored a grant.')?.rest).toBe(
      'Co-authored a grant.',
    );
  });

  it.each([
    // A qualifier stays in the prose, which still carries the date.
    ['In the summer of 1996, my uncle bought MegaRace.', { year: '1996' }],
    [
      'They put a computer in my bedroom in 1993 when I was 3. It was old.',
      { year: '1993', age: 'Age 3' },
    ],
    // The measure-noun guard is a negative lookahead, so an age with no comma
    // after it survives.
    ['When I was 12 I set a record.', { age: 'Age 12' }],
    ['I was 9 and it rained all week.', { age: 'Age 9' }],
    ['At the age of 16 I drove across the country.', { age: 'Age 16' }],
  ])('annotates without editing the prose: %s', (text, marker) => {
    expect(extractLogMarker(text)).toEqual({ ...marker, rest: text });
  });

  it.each([
    // Only the opening sentence dates an entry.
    'I still have it. I bought it in 1998.',
    // A bare count is not a marker.
    "I've been to approximately 50 countries, some of which I have forgotten.",
    // A measured quantity after "I was" is not an age.
    'I was 6 months into building Promptfoo when the acquisition closed.',
    'I was 1 of 3 founders on that team.',
    'I was 14 - 17 and playing a lot of video games.',
    // A model number is not a year.
    'It was an old Tandy 2000 with a turbo button.',
    // A marker with nothing left after it.
    'At 20, ',
  ])('leaves the gutter empty for: %s', (text) => {
    expect(extractLogMarker(text)).toBeNull();
  });
});

describe('extractLogMarker, extended phrasings', () => {
  it.each([
    [
      'At 7 I got my own computer.',
      { age: 'Age 7', rest: 'I got my own computer.' },
    ],
    [
      'At 15 and 16, buried in exam prep.',
      { age: 'Age 15–16', rest: 'Buried in exam prep.' },
    ],
  ])('lifts %s', (text, marker) => {
    expect(extractLogMarker(text)).toEqual(marker);
  });

  it.each([
    ['Around 14, RPGs took over.', 'Age ~14'],
    ['Six was also when school began.', 'Age 6'],
    ['I was bilingual by age 2, native in two languages.', 'Age 2'],
    ['Sonic hooked me. I beat it cover to cover at 6, then moved on.', 'Age 6'],
  ])('keeps the prose and annotates %s', (text, age) => {
    expect(extractLogMarker(text)).toEqual({ age, rest: text });
  });

  it.each([
    ['AUA, starting in 2015, turned into a wild ride.', { year: '2015' }],
    [
      'It ended well. Right around then, in 2019, a win at 21 pulled me in.',
      { year: '2019', age: 'Age 21' },
    ],
  ])('reads a set-off year anywhere: %s', (text, marker) => {
    expect(extractLogMarker(text)).toEqual({ ...marker, rest: text });
  });

  it.each([
    'We met at 6:30 for the run.',
    'I solved the cube at 3x3 speed.',
    'The finish was at 50 miles.',
    'Seven was the number on my jersey.',
  ])('reads no age from %s', (text) => {
    expect(extractLogMarker(text)).toBeNull();
  });
});

describe('the about page log', () => {
  const history = sectionEntries('Some history');

  // Markers repeat only what an entry says: never an age or year it lacks.
  it('annotates history entries only with markers they state', () => {
    const words = [
      'zero',
      'one',
      'two',
      'three',
      'four',
      'five',
      'six',
      'seven',
      'eight',
      'nine',
      'ten',
      'eleven',
      'twelve',
      'thirteen',
      'fourteen',
      'fifteen',
      'sixteen',
      'seventeen',
      'eighteen',
      'nineteen',
    ];
    const states = (entry: string, n: string) =>
      new RegExp(`\\b(${n}|${words[Number(n)] ?? n})\\b`, 'i').test(entry);

    expect(history.length).toBeGreaterThan(0);
    for (const entry of history) {
      const { year, age } = extractLogMarker(entry) ?? {};
      if (year) expect(entry).toContain(year.split(/[–-]/)[0]);
      if (age) {
        const first = age.replace(/^Age ~?/, '').split('–')[0];
        expect(states(entry, first), entry.slice(0, 40)).toBe(true);
      }
    }
  });

  it('reads the ages the history states, wherever they appear', () => {
    expect(
      history.map((entry) => extractLogMarker(entry)?.age ?? '-').join(', '),
    ).toBe(
      'Age 2, Age 6, Age 6, Age 7, -, -, -, -, -, -, Age ~14, Age 15–16, -, -, Age 21, -, -',
    );
  });
});
