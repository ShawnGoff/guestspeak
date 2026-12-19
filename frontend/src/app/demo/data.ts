/**
 * Mock data for the demo, in one place.
 *
 * Discover and the session room used to keep their own copies, and they drifted:
 * a card read "code PLZ-4ME · 312 attending · 24 questions" and the room it
 * opened said GS-7XK, 143 attendees and six questions, hosted by someone who was
 * not on the card. Both pages now read from here, so what a card promises is
 * what the room shows.
 */

export type Q = {
  id: number;
  text: string;
  echoes: number;
  echoed: boolean;
  answered: boolean;
  starred: boolean;
  hidden?: boolean;
  /** Waiting for host approval — seen only by its author and the host's queue. */
  pending?: boolean;
  /** Asked by the person using the demo. The product does not let you Echo your own. */
  mine?: boolean;
  author: string;
  authorColor: string;
  ago: string;
  ts: number;
  host_reply?: string;
  supporters?: string[];
};

export type DemoSession = {
  key: string;
  title: string;
  org: string;
  host: string;
  code: string;
  attendees: number;
  tags: string[];
  /** Discover shows this one with host controls ("Step in as host"). */
  isHost: boolean;
  startedLabel: string;
  remainingLabel: string;
  seed: Q[];
  autoQ: string;
};

const BASE_TS = Date.now();
const ago = (mins: number) => BASE_TS - mins * 60_000;

const SEED_NBA: Q[] = [
  {
    id: 1,
    text: 'What adjustments did you make at halftime that turned the game around tonight?',
    echoes: 87, echoed: false, answered: false, starred: true,
    author: 'courtside_kai', authorColor: '#DC2626',
    ago: '2m ago', ts: ago(2),
    supporters: ['hoop_dreams_4', 'lakeshow_liv', 'the_stat_line', 'bench_mob_77'],
  },
  {
    id: 2,
    text: 'How do you manage player minutes when the schedule gets brutal — 4 games in 6 nights?',
    echoes: 54, echoed: false, answered: false, starred: false,
    author: 'hoop_dreams_4', authorColor: '#059669',
    ago: '4m ago', ts: ago(4),
  },
  {
    id: 3,
    text: "What's your philosophy on developing young talent vs. playing to win right now?",
    echoes: 41, echoed: false, answered: false, starred: false,
    author: 'lakeshow_liv', authorColor: '#7C3AED',
    ago: '5m ago', ts: ago(5),
  },
  {
    id: 4,
    text: 'How involved are you in trade deadline conversations with the front office?',
    echoes: 33, echoed: false, answered: false, starred: false,
    author: 'the_stat_line', authorColor: '#D97706',
    ago: '8m ago', ts: ago(8),
  },
  {
    id: 5,
    text: 'What does your film room process look like — how far ahead do you prep for opponents?',
    echoes: 98, echoed: false, answered: true, starred: false,
    author: 'bench_mob_77', authorColor: '#2563EB',
    ago: '10m ago', ts: ago(10),
    host_reply: "We usually start the opponent's tendencies two days out. By game day I want every guy knowing the pick-and-roll coverage cold.",
  },
  {
    id: 6,
    text: 'How do you keep veteran players bought in when their roles change late in their careers?',
    echoes: 19, echoed: false, answered: false, starred: false,
    author: 'paint_and_pick', authorColor: '#0891B2',
    ago: '13m ago', ts: ago(13),
  },
];

const SEED_STARTUP: Q[] = [
  {
    id: 1,
    text: "What's your biggest differentiator and why hasn't a larger player built this already?",
    echoes: 74, echoed: false, answered: false, starred: true,
    author: 'venture_vince', authorColor: '#7C3AED',
    ago: '2m ago', ts: ago(2),
    supporters: ['founding_vibes', 'seed_round_sue', 'angel_alicia', 'cap_table_cal'],
  },
  {
    id: 2,
    text: 'How did you validate demand before writing a single line of code?',
    echoes: 61, echoed: false, answered: false, starred: false,
    author: 'founding_vibes', authorColor: '#059669',
    ago: '3m ago', ts: ago(3),
  },
  {
    id: 3,
    text: "What does your path to profitability look like and what's your runway right now?",
    echoes: 39, echoed: false, answered: false, starred: false,
    author: 'seed_round_sue', authorColor: '#DC2626',
    ago: '6m ago', ts: ago(6),
  },
  {
    id: 4,
    text: 'Are you going enterprise or consumer first — and why?',
    echoes: 28, echoed: false, answered: false, starred: false,
    author: 'angel_alicia', authorColor: '#D97706',
    ago: '8m ago', ts: ago(8),
  },
  {
    id: 5,
    text: "What's your fundraising plan after today — Seed extension or straight to Series A?",
    echoes: 103, echoed: false, answered: true, starred: false,
    author: 'cap_table_cal', authorColor: '#2563EB',
    ago: '11m ago', ts: ago(11),
    host_reply: "We're heads-down on a seed extension right now — want to hit two more proof points before we go out for A.",
  },
  {
    id: 6,
    text: 'How are you thinking about hiring — when do you bring on your first non-technical role?',
    echoes: 12, echoed: false, answered: false, starred: false,
    author: 'operator_opal', authorColor: '#0891B2',
    ago: '14m ago', ts: ago(14),
  },
];

/**
 * A room the person using the demo has just opened from the create form.
 *
 * It used to get the album-release questions whatever it was called, so a
 * "Morning Drive Q&A" opened onto a room asking about track 4 and the vault —
 * fifteen minutes old, with answers already given. These fit any topic, are a
 * few minutes old at most, and nothing is starred or answered: the host has
 * only just arrived.
 */
const SEED_NEW: Q[] = [
  {
    id: 1,
    text: "What's something about this that most people get completely wrong?",
    echoes: 14, echoed: false, answered: false, starred: false,
    author: 'early_bird_ana', authorColor: '#7C3AED',
    ago: '3m ago', ts: ago(3),
  },
  {
    id: 2,
    text: "If you were starting over today, what's the one thing you'd do differently?",
    echoes: 9, echoed: false, answered: false, starred: false,
    author: 'front_row_fin', authorColor: '#059669',
    ago: '2m ago', ts: ago(2),
  },
  {
    id: 3,
    text: "What's the question you wish people asked you more often?",
    echoes: 6, echoed: false, answered: false, starred: false,
    author: 'curious_cam', authorColor: '#D97706',
    ago: '2m ago', ts: ago(2),
  },
  {
    id: 4,
    text: 'What are you most excited about for the rest of the year?',
    echoes: 3, echoed: false, answered: false, starred: false,
    author: 'tuned_in_tess', authorColor: '#2563EB',
    ago: '1m ago', ts: ago(1),
  },
];

export const LIVE_SESSIONS: DemoSession[] = [
  {
    key: 'pulse',
    title: 'Coach Marcus Ellis — Postgame AMA',
    org: '97.5 The Pulse · Live Radio',
    host: '97.5 The Pulse',
    code: 'PLZ-4ME',
    attendees: 312,
    tags: ['NBA', 'Basketball', 'AMA'],
    isHost: true,
    startedLabel: 'Tonight · started 15 min ago',
    remainingLabel: '45 min remaining',
    seed: SEED_NBA,
    autoQ: 'Which young player on your roster has surprised you the most this season?',
  },
  {
    key: 'founders',
    title: 'Startup Demo Day — Spring Cohort Pitches',
    org: 'Founders & Funders SF',
    host: 'Founders & Funders SF',
    code: 'FF-9QR',
    attendees: 88,
    tags: ['Startups', 'Funding', 'Pitches'],
    isHost: false,
    startedLabel: 'Today · started 15 min ago',
    remainingLabel: '1 hr remaining',
    seed: SEED_STARTUP,
    autoQ: "What's the one metric you obsess over above all others right now?",
  },
];

export const UPCOMING_SESSIONS = [
  {
    id: 3,
    title: 'New Album Listening Party — Sable & The Echo',
    org: 'Westside Records',
    when: 'Tonight · 8:00 PM',
    registered: 156,
    tags: ['Music', 'Artist', 'Live'],
  },
  {
    // Fictional on purpose. These read as real organisations endorsing the
    // product, and two of them were: a university and a city council.
    id: 4,
    title: 'Intro to Machine Learning — Open Office Hours',
    org: 'Northgate Online Learning',
    when: 'Tomorrow · 11:00 AM',
    registered: 94,
    tags: ['ML', 'Education', 'Q&A'],
  },
  {
    id: 5,
    title: 'District 7 Town Hall — Community Listening Session',
    org: 'Harbor City Council',
    when: 'Sat · 10:00 AM',
    registered: 203,
    tags: ['Civic', 'Policy', 'Community'],
  },
];

export function findByCode(code: string): DemoSession | undefined {
  const c = code.trim().toUpperCase();
  return LIVE_SESSIONS.find(s => s.code === c);
}

/** Stable per title, so a reload does not hand the room a different code. */
function codeFor(title: string): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let h = 0;
  for (const ch of title) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  let out = '';
  for (let i = 0; i < 3; i++) { out += alphabet[h % alphabet.length]; h = Math.floor(h / alphabet.length); }
  return `GS-${out}`;
}

/** The room the create form launches into. */
export function createdSession(title: string): DemoSession {
  return {
    key: 'created',
    title,
    org: 'Your session',
    host: 'You',
    code: codeFor(title),
    attendees: 18,
    tags: [],
    isHost: true,
    startedLabel: 'Started just now',
    remainingLabel: 'No end time set',
    seed: SEED_NEW,
    autoQ: 'Where can people follow along after the show?',
  };
}
