import { prisma } from "../config/prisma/PrismaService.js";
import { toPublicProperty } from "./propertyServices.js";
import { getMemoryCache, setMemoryCache } from "../utils/memoryCache.js";
import { rankProperties, buildInterest, EVENT_WEIGHTS } from "./recommendation/scoring.js";

const BEHAVIOUR_WINDOW_DAYS = 90;
const MAX_CANDIDATES = 500;

const PROPERTY_SELECT = {
  id: true,
  title: true,
  description: true,
  governorate: true,
  city: true,
  district: true,
  address: true,
  latitude: true,
  longitude: true,
  nearestUniversity: true,
  distanceToUniversity: true,
  propertyType: true,
  propertyClass: true,
  targetTenantType: true,
  genderAllowed: true,
  rooms: true,
  startingPrice: true,
  isFurnished: true,
  electricityIncluded: true,
  waterIncluded: true,
  internetIncluded: true,
  amenities: true,
  isAvailable: true,
  viewsCount: true,
  status: true,
  isVerified: true,
  createdAt: true,
  updatedAt: true,
  rooms_: {
    select: {
      id: true,
      roomType: true,
      pricePerBed: true,
      totalBeds: true,
      availableBeds: true,
      status: true,
      photoUrl: true,
    },
  },
  images: {
    orderBy: [{ isPrimary: "desc" }, { order: "asc" }],
    take: 1,
    select: { id: true, url: true, publicId: true, category: true, isPrimary: true, order: true },
  },
};

// Candidate listings change rarely; share them across students for a minute.
async function getCandidates() {
  const key = "recommendations:candidates";
  const cached = getMemoryCache(key);
  if (cached) return cached;
  const list = await prisma.property.findMany({
    where: { deletedAt: null, status: "APPROVED", isAvailable: true },
    select: PROPERTY_SELECT,
    orderBy: { createdAt: "desc" },
    take: MAX_CANDIDATES,
  });
  setMemoryCache(key, list, 60);
  return list;
}

async function buildProfile(userId, propertiesById) {
  const since = new Date(Date.now() - BEHAVIOUR_WINDOW_DAYS * 86400000);

  const [preference, profile, events, favorites, recent, bookings] = await Promise.all([
    prisma.studentPreference.findUnique({ where: { userId } }),
    prisma.profile.findUnique({ where: { userId }, select: { gender: true, university: true } }),
    prisma.userEvent.findMany({
      where: {
        userId,
        createdAt: { gte: since },
        type: { in: Object.keys(EVENT_WEIGHTS) },
        propertyId: { not: null },
      },
      select: { type: true, propertyId: true },
      orderBy: { createdAt: "desc" },
      take: 2000,
    }),
    prisma.favorite.findMany({ where: { userId }, select: { propertyId: true } }),
    prisma.recentlyViewed.findMany({
      where: { userId, viewedAt: { gte: since } },
      select: { propertyId: true },
    }),
    prisma.booking.findMany({
      where: { tenantId: userId, status: { not: "CANCELLED" } },
      select: { propertyId: true },
    }),
  ]);

  // Interest per listing: sum of event weights, favourites and recent views
  const interactions = new Map();
  const bump = (id, w) => id && interactions.set(id, (interactions.get(id) || 0) + w);
  for (const e of events) bump(e.propertyId, EVENT_WEIGHTS[e.type] || 0);
  for (const f of favorites) bump(f.propertyId, EVENT_WEIGHTS.favorite_add);
  for (const r of recent) bump(r.propertyId, EVENT_WEIGHTS.property_view);

  // Answers always drive the student's *own* housing suggestions (that's why they gave them).
  // allowMatching only controls comparing them with other students (roommate matching, phase 3).
  const usePreference = Boolean(preference?.completedAt);

  const university =
    (usePreference && preference.university) || profile?.university || null;

  return {
    pref: usePreference ? preference : null,
    university,
    gender: profile?.gender || undefined,
    interest: buildInterest(interactions, propertiesById),
    bookedPropertyIds: new Set(bookings.map((b) => b.propertyId)),
    hasPreference: Boolean(usePreference),
  };
}

/**
 * Personalised ranking for one student.
 * limit = how many to return; pass a large number (e.g. 100) to get a score for every listing.
 */
export async function getRecommendationsService(userId, { limit = 12 } = {}) {
  const candidates = await getCandidates();
  const byId = new Map(candidates.map((p) => [p.id, p]));
  const profile = await buildProfile(userId, byId);

  const { personalised, items } = rankProperties(candidates, profile, { limit });

  return {
    personalised,
    basis: {
      preferences: profile.hasPreference,
      behaviour: profile.interest.total >= 2,
      university: profile.university,
    },
    items: items.map((i) => ({
      property: toPublicProperty(i.property),
      score: i.score,
      reasons: i.reasons,
    })),
  };
}
