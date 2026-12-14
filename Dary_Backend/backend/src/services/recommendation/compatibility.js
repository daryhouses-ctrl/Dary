/**
 * Smart suggestions — phase 3: roommate compatibility (rule-based).
 *
 * compareLifestyles(a, b) → how well two students would live together, 0–100.
 * Pure function, no database: easy to test, and the weights can later be
 * tuned from the "are you comfortable with your roommates?" follow-up answers.
 */

// How much each habit matters for sharing a room
export const COMPAT_WEIGHTS = {
  cleanliness: 25,
  sleep: 20,
  quiet: 20,
  smoking: 15,
  guests: 10,
  study: 5,
  cooking: 5,
};

// Fewer shared answers than this → not enough to say anything
const MIN_SHARED = 3;

const ORDINAL = {
  guests: { rarely: 0, sometimes: 1, often: 2 },
  cooking: { rarely: 0, sometimes: 1, daily: 2 },
};

function sleepRatio(a, b) {
  if (a === b) return 1;
  if (a === "flexible" || b === "flexible") return 0.7;
  return 0; // early vs late
}

function studyRatio(a, b) {
  if (a === b) return 1;
  if (a === "mixed" || b === "mixed") return 0.8;
  return 0.6; // one at home, one outside: fine, just less in common
}

function scaleRatio(a, b) {
  return 1 - Math.abs(Number(a) - Number(b)) / 4; // 1–5 scale
}

function ordinalRatio(map, a, b) {
  const d = Math.abs(map[a] - map[b]);
  return d === 0 ? 1 : d === 1 ? 0.6 : 0.2;
}

/** Smoking: one smoker + one who won't accept smoking at home can't share a room. */
function smoking(a, b) {
  const pair = [a, b].sort().join("+");
  if (pair === "no_strict+yes") return { ratio: 0, dealbreaker: true };
  if (a === b) return { ratio: 1, dealbreaker: false };
  if (pair === "no_ok+yes") return { ratio: 0.7, dealbreaker: false };
  return { ratio: 1, dealbreaker: false }; // two non-smokers
}

const has = (v) => v !== undefined && v !== null && v !== "";

/**
 * a, b: lifestyle objects { sleep, study, quiet, cleanliness, smoking, guests, cooking }
 * returns { score: 0-100 | null, dealbreaker, differences: string[] }
 *   score null = not enough answers in common to judge
 *   differences = habits where they clearly differ (for the admin, never shown to students)
 */
export function compareLifestyles(a, b) {
  if (!a || !b) return { score: null, dealbreaker: false, differences: [] };

  let earned = 0;
  let possible = 0;
  let shared = 0;
  let dealbreaker = false;
  const differences = [];

  const add = (key, ratio) => {
    earned += COMPAT_WEIGHTS[key] * ratio;
    possible += COMPAT_WEIGHTS[key];
    shared += 1;
    if (ratio <= 0.4) differences.push(key);
  };

  if (has(a.cleanliness) && has(b.cleanliness)) add("cleanliness", scaleRatio(a.cleanliness, b.cleanliness));
  if (has(a.sleep) && has(b.sleep)) add("sleep", sleepRatio(a.sleep, b.sleep));
  if (has(a.quiet) && has(b.quiet)) add("quiet", scaleRatio(a.quiet, b.quiet));
  if (has(a.smoking) && has(b.smoking)) {
    const s = smoking(a.smoking, b.smoking);
    add("smoking", s.ratio);
    if (s.dealbreaker) dealbreaker = true;
  }
  if (has(a.guests) && has(b.guests)) add("guests", ordinalRatio(ORDINAL.guests, a.guests, b.guests));
  if (has(a.study) && has(b.study)) add("study", studyRatio(a.study, b.study));
  if (has(a.cooking) && has(b.cooking)) add("cooking", ordinalRatio(ORDINAL.cooking, a.cooking, b.cooking));

  if (dealbreaker) return { score: 0, dealbreaker: true, differences };
  if (shared < MIN_SHARED) return { score: null, dealbreaker: false, differences: [] };

  return { score: Math.round((earned / possible) * 100), dealbreaker: false, differences };
}

/**
 * One student against everyone already living in a room.
 * others: [{ id, lifestyle }]
 * returns { score, dealbreaker, compared, total, perPerson: [{ id, score, dealbreaker, differences }] }
 *   score = the lowest pairwise score (you share the room with all of them, so the
 *   weakest pair is what decides how comfortable it will be), null if nobody comparable.
 */
export function compareWithRoom(me, others) {
  const perPerson = others.map((o) => ({ id: o.id, ...compareLifestyles(me, o.lifestyle) }));
  const comparable = perPerson.filter((p) => p.score !== null);
  const dealbreaker = comparable.some((p) => p.dealbreaker);
  const score = comparable.length ? Math.min(...comparable.map((p) => p.score)) : null;
  return { score, dealbreaker, compared: comparable.length, total: others.length, perPerson };
}
