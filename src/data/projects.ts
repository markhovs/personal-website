/**
 * The register of things I have built.
 *
 * Two groups, both kept deliberately:
 *
 * - `shipped` — selected work I built, led, or won with, and can be pointed at.
 * - `archive` — earlier projects and experiments. A register that deletes its
 *   own history is a brochure, so these stay, stepped down rather than removed.
 *
 * Shipped entries cite either a role in `src/data/resume/work.ts` or the
 * source repository for a personal project. Résumé-backed dates and numeric
 * claims are cross-checked; repository evidence is reviewed when adding or
 * updating an entry. Archive entries are maintained here directly. Public
 * destinations still need live-link review.
 */
type ProjectStatus = 'shipped' | 'archive';

export interface Project {
  title: string;
  /** Role, venue, or one-line positioning. Rendered as a mono label. */
  subtitle?: string;
  /**
   * Public destination for the work. Entries without one are rendered as
   * visibly inert rather than as cards that look clickable and are not.
   */
  link?: string;
  /** Résumé role that backs a shipped entry's dates and numeric claims. */
  sourceWork?: string;
  /** Source repository backing a personal project's dates and description. */
  sourceRepository?: string;
  /**
   * Screenshot, where one exists. Optional: the card and the register row are
   * both designed to read on type and rules alone, so a new entry does not
   * need art invented for it.
   */
  image?: string;
  /**
   * ISO date my work on the project started, or a one-off shipped.
   * This is project activity, not necessarily a public launch date.
   */
  date: string;
  /** ISO date project activity ended. Omitted on one-offs and live work. */
  endDate?: string;
  /**
   * The project is still active. This is deliberately independent of the
   * historical role named by `subtitle`: a project can continue after an
   * acquisition or employment transition. Drives the amber `Present` reading
   * and is mutually exclusive with `endDate`.
   */
  ongoing?: boolean;
  desc: string;
  /** Technologies named by the résumé or source repository. */
  tech?: string[];
  status: ProjectStatus;
}

/**
 * Hand-ordered, most recent activity first within each group. Live work leads,
 * then sorts by its own start date; finished work sorts by its end (or one-off)
 * date. `projects.test.ts` pins the complete comparator, including ties.
 */
const data: Project[] = [
  // ---- Featured ----
  {
    title: 'Proofs of Inference (zkML)',
    subtitle: 'ETHGlobal Prague 2025 — 2× 1st place',
    link: 'https://ethglobal.com/showcase/proofs-of-inference-6rug4',
    image: '/images/projects/proofs-of-inference.webp',
    sourceRepository: 'https://github.com/markhovs/proofs-of-inference',
    date: '2025-06-01',
    desc: 'A decentralized marketplace to request, verify, and pay for private, auditable AI inference. ML models compile into zk-SNARK circuits, so a provider can prove a specific model produced a specific output without revealing the model or data.',
    tech: [
      'ezkl / zkML',
      'Solidity',
      'Hedera EVM',
      'Filecoin + Akave',
      'Node.js',
      'Python',
      'React',
    ],
    status: 'shipped',
  },
  {
    title: 'One-Click DPP',
    subtitle: "TUM Master's thesis + working pilot",
    link: 'https://github.com/markhovs/dpp-pilot-project',
    image: '/images/projects/dpp.webp',
    sourceRepository: 'https://github.com/markhovs/dpp-pilot-project',
    date: '2025-04-01',
    desc: "My TUM master's thesis, turned into a working system. A Digital Product Passport platform built on Asset Administration Shell (AAS) digital twins: once the integrations are in place, it spins up a standards-compliant digital twin for a product with a single click.",
    tech: [
      'AAS',
      'Digital Twins',
      'TypeScript',
      'Python',
      'Docker',
      'Microservices',
    ],
    status: 'shipped',
  },
  {
    title: 'Deepchar',
    subtitle: 'AUA capstone — NLP transliteration',
    link: 'https://deepchar.github.io/',
    image: '/images/projects/deepchar.webp',
    sourceRepository: 'https://github.com/deepchar/deepchar',
    date: '2020-01-20',
    desc: 'An NLP toolkit for character-level transliteration using sequence-to-sequence models and transfer learning (a character-level Fairseq fork). Ships pre-trained models and JavaScript & Python client libraries.',
    tech: ['Python', 'PyTorch', 'Fairseq', 'seq2seq', 'NLP'],
    status: 'shipped',
  },

  // ---- Archive ----
  {
    title: 'Smart Wristband Handshake',
    subtitle: 'Think. Make. Start. (TUM)',
    link: 'https://github.com/markhovs/smart-wristband-handshake',
    image: '/images/projects/smart-wristband.webp',
    date: '2024-07-01',
    desc: 'A wearable that exchanges contact details when two people shake hands at conferences and events. Embedded firmware paired with a Flutter companion app.',
    tech: ['Flutter/Dart', 'C/C++ Firmware', 'Embedded', 'BLE'],
    status: 'archive',
  },
  {
    title: 'AI Go-to-Market Automation',
    subtitle: 'rentcard GmbH — TUM project study',
    image: '/images/projects/rentcard.webp',
    date: '2024-04-01',
    desc: 'Built and A/B-tested an AI-driven go-to-market pipeline and lead magnets for a B2C platform, validating AI-assisted marketing and growth experiments.',
    tech: ['AI Marketing Automation', 'A/B Testing', 'Go-to-Market'],
    status: 'archive',
  },
  {
    title: 'Megerian Carpets GAN',
    subtitle: 'FAST ML final project',
    link: 'https://github.com/markhovs/Megerian-Carpet-GAN',
    image: '/images/projects/megerian-GAN.webp',
    date: '2020-01-24',
    desc: 'Trained a StyleGAN to generate original carpet designs for Megerian Carpet. Augmented ~600 scraped samples 8× and produced compelling synthetic designs.',
    tech: ['Python', 'StyleGAN', 'PyTorch', 'Computer Vision'],
    status: 'archive',
  },
  {
    title: 'Ambulance Feedback',
    subtitle: 'Open Gov Data Hackathon — Winner',
    link: 'https://github.com/markhovs/ambulance-feedback-app',
    image: '/images/projects/ambulance_feedback.webp',
    date: '2019-08-28',
    desc: 'A feedback system for ambulance services with user-ID database lookup and SMS verification, built in a 2-day hackathon and awarded first place.',
    tech: ['React', 'Node.js', 'SMS', 'PostgreSQL'],
    status: 'archive',
  },
  {
    title: 'NBA Stats Dashboard',
    subtitle: 'Interactive R Shiny dashboard',
    link: 'https://github.com/markhovs/NBA-stats-dashboard',
    image: '/images/projects/nba-dashboard.webp',
    date: '2019-05-01',
    desc: 'Pulls real NBA APIs, derives statistics about players and teams, and visualizes them in a fully interactive R Shiny dashboard.',
    tech: ['R', 'R Shiny', 'Data Analysis', 'Data Viz'],
    status: 'archive',
  },
];

/** Selected work, most recent activity first. */
export const shipped = data.filter((project) => project.status === 'shipped');

/** Earlier projects and experiments, most recent first. */
export const archive = data.filter((project) => project.status === 'archive');

export default data;
