/**
 * Smart suggestions — scoring (phase 2, rule-based).
 *
 * Pure functions: no database access, so they can be unit-tested and later
 * swapped for a learned model without touching the endpoint.
 *
 * Every listing gets 0–100. Each component only counts when we actually know
 * something about the student for it (e.g. no budget answer → budget is skipped
 * and the other components are rescaled), so a half-filled questionnaire still
 * produces sensible scores.
 */

export const WEIGHTS = {
  university: 30,
  budget: 20,
  room: 15,
  distance: 10,
  amenities: 10,
  behaviour: 15,
};

// A component that earns at least this share of its weight becomes a "reason"
const REASON_THRESHOLD = 0.7;

// Behaviour event weights (how strongly an action signals interest)
export const EVENT_WEIGHTS = {
  property_view: 1,
  gallery_open: 2,
  favorite_add: 3,
  booking_request: 4,
};

export function normalizeAr(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, "") // diacritics
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}

const stripUniversityWord = (s) => s.replace(/^(جامعه|university of)\s+/, "").replace(/\s+university$/, "").trim();

export function sameUniversity(a, b) {
  const x = normalizeAr(a);
  const y = normalizeAr(b);
  if (!x || !y) return false;
  if (x === y || x.includes(y) || y.includes(x)) return true;
  const cx = stripUniversityWord(x);
  const cy = stripUniversityWord(y);
  return cx.length >= 3 && cy.length >= 3 && (cx === cy || cx.includes(cy) || cy.includes(cx));
}

const SINGLE_TYPES = new Set(["studio", "private_room"]);
const SHARED_TYPES = new Set(["shared_room", "shared_apartment"]);

function availableRooms(property) {
  const rooms = Array.isArray(property.rooms_) ? property.rooms_ : [];
  return rooms.filter((r) => Number(r.availableBeds) > 0 && r.status !== "FULL");
}

/** Cheapest bed the student could actually book, optionally limited to a room kind. */
export function cheapestPrice(property, roomPreference) {
  let rooms = availableRooms(property);
  if (roomPreference === "SINGLE") {
    const singles = rooms.filter((r) => r.roomType === "SINGLE");
    if (singles.length) rooms = singles;
  } else if (roomPreference === "SHARED") {
    const shared = rooms.filter((r) => r.roomType !== "SINGLE");
    if (shared.length) rooms = shared;
  }
  const prices = rooms.map((r) => Number(r.pricePerBed)).filter((n) => Number.isFinite(n) && n > 0);
  if (prices.length) return Math.min(...prices);
  const start = Number(property.startingPrice);
  return Number.isFinite(start) && start > 0 ? start : null;
}

function roomMatches(property, roomPreference) {
  if (!roomPreference || roomPreference === "ANY") return true;
  const rooms = availableRooms(property);
  if (roomPreference === "SINGLE") {
    return rooms.some((r) => r.roomType === "SINGLE") || (!rooms.length && SINGLE_TYPES.has(property.propertyType));
  }
  return rooms.some((r) => r.roomType !== "SINGLE") || (!rooms.length && SHARED_TYPES.has(property.propertyType));
}

function hasAmenity(property, wanted) {
  const w = normalizeAr(wanted);
  return (property.amenities || []).some((a) => {
    const n = normalizeAr(a);
    return n === w || n.includes(w) || w.includes(n);
  });
}

/** Hard rules: listings the student can't or wouldn't book are dropped entirely. */
export function isEligible(property, profile) {
  // A student who told us their university only sees housing near that university —
  // never a "good match" next to a different campus.
  if (profile.university && !sameUniversity(property.nearestUniversity, profile.university)) return false;
  const g = profile.gender; // MALE | FEMALE | undefined
  if (g === "MALE" && property.genderAllowed === "female_only") return false;
  if (g === "FEMALE" && property.genderAllowed === "male_only") return false;
  const rooms = Array.isArray(property.rooms_) ? property.rooms_ : [];
  if (rooms.length && !availableRooms(property).length) return false; // fully booked
  if (profile.bookedPropertyIds?.has(property.id)) return false; // already requested
  return true;
}

/**
 * Summarise what the student looked at into an "interest" profile.
 * interactions: Map<propertyId, weight>; properties: listings by id.
 */
export function buildInterest(interactions, propertiesById) {
  const universities = new Map();
  const types = new Map();
  const prices = [];
  let total = 0;

  for (const [id, weight] of interactions) {
    const p = propertiesById.get(id);
    if (!p) continue;
    total += weight;
    const u = normalizeAr(p.nearestUniversity);
    if (u) universities.set(u, (universities.get(u) || 0) + weight);
    if (p.propertyType) types.set(p.propertyType, (types.get(p.propertyType) || 0) + weight);
    const price = cheapestPrice(p);
    if (price) for (let i = 0; i < weight; i++) prices.push(price);
  }

  prices.sort((a, b) => a - b);
  const medianPrice = prices.length ? prices[Math.floor(prices.length / 2)] : null;
  const top = (m) => [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  return { total, topUniversity: top(universities), topType: top(types), medianPrice };
}

/**
 * profile = {
 *   pref: StudentPreference | null (only when completed & allowed),
 *   gender, interest (from buildInterest), bookedPropertyIds: Set
 * }
 * returns { score 0-100, reasons: string[], parts }
 */
export function scoreProperty(property, profile) {
  const pref = profile.pref || null;
  const interest = profile.interest || { total: 0 };
  let earned = 0;
  let possible = 0;
  const parts = {};

  const add = (key, ratio) => {
    const w = WEIGHTS[key];
    parts[key] = Math.round(w * ratio * 10) / 10;
    earned += w * ratio;
    possible += w;
  };

  // 1. University (questionnaire answer, else the university on their profile)
  const wantedUniversity = profile.university || pref?.university || null;
  const uniMatch = wantedUniversity ? sameUniversity(property.nearestUniversity, wantedUniversity) : false;
  if (wantedUniversity) add("university", uniMatch ? 1 : 0);

  // 2. Budget (answer first, otherwise what they tend to look at)
  const price = cheapestPrice(property, pref?.roomPreference);
  let min = pref?.budgetMin ?? null;
  let max = pref?.budgetMax ?? null;
  let budgetFromBehaviour = false;
  if (min == null && max == null && interest.medianPrice && interest.total >= 3) {
    min = Math.round(interest.medianPrice * 0.7);
    max = Math.round(interest.medianPrice * 1.3);
    budgetFromBehaviour = true;
  }
  if ((min != null || max != null) && price != null) {
    const lo = min ?? 0;
    const hi = max ?? Infinity;
    let ratio = 0;
    if (price >= lo && price <= hi) ratio = 1;
    // Cheaper than a budget the student *gave* is fine; cheaper than what they
    // usually *browse* only half-matches (they may be looking for something nicer).
    else if (price < lo) ratio = budgetFromBehaviour ? 0.5 : 1;
    else if (price <= hi * 1.15) ratio = 0.5;
    add("budget", ratio);
  }

  // 3. Room kind
  if (pref?.roomPreference && pref.roomPreference !== "ANY") {
    add("room", roomMatches(property, pref.roomPreference) ? 1 : 0);
  }

  // 4. Distance — only meaningful when it's near *their* university
  if (pref?.maxDistanceKm != null && uniMatch && property.distanceToUniversity != null) {
    const d = Number(property.distanceToUniversity);
    const limit = Number(pref.maxDistanceKm);
    add("distance", d <= limit ? 1 : d <= limit * 1.5 ? 0.5 : 0);
  }

  // 5. Must-have amenities
  const wanted = Array.isArray(pref?.mustHaveAmenities) ? pref.mustHaveAmenities : [];
  if (wanted.length) {
    const got = wanted.filter((a) => hasAmenity(property, a)).length;
    add("amenities", got / wanted.length);
  }

  // 6. Similar to what they've been looking at
  if (interest.total >= 2) {
    let sim = 0;
    if (interest.topUniversity && normalizeAr(property.nearestUniversity) === interest.topUniversity) sim += 0.5;
    if (interest.topType && property.propertyType === interest.topType) sim += 0.25;
    if (interest.medianPrice && price != null && Math.abs(price - interest.medianPrice) <= interest.medianPrice * 0.3) sim += 0.25;
    add("behaviour", sim);
  }

  const score = possible > 0 ? Math.round((earned / possible) * 100) : 0;

  const reasons = [];
  const strong = (key) => parts[key] != null && parts[key] >= WEIGHTS[key] * REASON_THRESHOLD;
  if (strong("university")) reasons.push("near_your_university");
  if (strong("budget")) reasons.push(budgetFromBehaviour ? "price_like_you_browse" : "within_budget");
  if (strong("room")) reasons.push(pref.roomPreference === "SINGLE" ? "single_room" : "shared_room");
  if (strong("distance")) reasons.push("within_distance");
  if (strong("amenities")) reasons.push("has_your_amenities");
  if (strong("behaviour")) reasons.push("similar_to_viewed");

  return { score, reasons, parts, hasSignal: possible > 0 };
}

/** Fallback ordering when we know nothing about the student yet. */
export function popularityScore(property, now = Date.now()) {
  const views = Number(property.viewsCount) || 0;
  const ageDays = Math.max(0, (now - new Date(property.createdAt || now).getTime()) / 86400000);
  const freshness = Math.max(0, 1 - ageDays / 60); // newer listings get a small lift
  return Math.round(Math.min(100, Math.log10(views + 1) * 30 + freshness * 20));
}

/**
 * Rank listings for one student.
 * Returns [{ property, score, reasons }] best first.
 */
export function rankProperties(properties, profile, { limit = 12, now = Date.now() } = {}) {
  const eligible = properties.filter((p) => isEligible(p, profile));

  const scored = eligible.map((p) => {
    const s = scoreProperty(p, profile);
    return { property: p, score: s.score, reasons: s.reasons, hasSignal: s.hasSignal, pop: popularityScore(p, now) };
  });

  const personalised = scored.some((s) => s.hasSignal);
  // Don't pad the list with poor matches ("0% match" helps nobody)
  const MIN_SCORE = 25;
  const shown = personalised ? scored.filter((s) => s.score >= MIN_SCORE) : scored;

  shown.sort((a, b) =>
    personalised ? b.score - a.score || b.pop - a.pop : b.pop - a.pop,
  );

  return {
    personalised,
    items: shown.slice(0, limit).map(({ property, score, reasons, pop }) => ({
      property,
      score: personalised ? score : pop,
      reasons: personalised ? reasons : ["popular"],
    })),
  };
}
