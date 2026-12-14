import { prisma } from "../config/prisma/PrismaService.js";
import { AppError } from "../core/middleware/error/AppError.js";
import { compareWithRoom } from "./recommendation/compatibility.js";

/** Students currently living in a room = finalised (CLOSED) bookings whose stay hasn't ended. */
function occupyingBookingsWhere(extra = {}) {
  const now = new Date();
  return {
    status: "CLOSED",
    OR: [{ endDate: null }, { endDate: { gte: now } }],
    ...extra,
  };
}

/** Lifestyle answers of students who allowed being compared. */
async function consentingLifestyles(userIds) {
  if (!userIds.length) return new Map();
  const rows = await prisma.studentPreference.findMany({
    where: { userId: { in: userIds }, allowMatching: true, completedAt: { not: null } },
    select: { userId: true, lifestyle: true },
  });
  return new Map(rows.filter((r) => r.lifestyle).map((r) => [r.userId, r.lifestyle]));
}

/**
 * For a student looking at a listing: how well they'd fit with the people in each room.
 * Only a number per room is returned — never who lives there or what they answered.
 */
export async function getPropertyCompatibilityService(userId, propertyId) {
  const me = await prisma.studentPreference.findUnique({
    where: { userId },
    select: { lifestyle: true, allowMatching: true, completedAt: true },
  });

  if (!me?.completedAt || !me.lifestyle) return { available: false, reason: "no_answers", rooms: [] };
  if (me.allowMatching === false) return { available: false, reason: "not_allowed", rooms: [] };

  const bookings = await prisma.booking.findMany({
    where: occupyingBookingsWhere({ propertyId, tenantId: { not: userId } }),
    select: { roomId: true, tenantId: true },
  });

  const lifestyles = await consentingLifestyles([...new Set(bookings.map((b) => b.tenantId))]);

  const byRoom = new Map();
  for (const b of bookings) {
    if (!byRoom.has(b.roomId)) byRoom.set(b.roomId, []);
    byRoom.get(b.roomId).push(b.tenantId);
  }

  const rooms = [];
  for (const [roomId, tenantIds] of byRoom) {
    const others = tenantIds.filter((id) => lifestyles.has(id)).map((id) => ({ id, lifestyle: lifestyles.get(id) }));
    const result = compareWithRoom(me.lifestyle, others);
    rooms.push({
      roomId,
      occupants: tenantIds.length,
      compared: result.compared,
      score: result.score,
      dealbreaker: result.dealbreaker,
    });
  }

  return { available: true, reason: null, rooms };
}

/**
 * For an admin confirming a booking: the requesting student against each person
 * already in that room, with the habits where they clearly differ.
 */
export async function getBookingCompatibilityService(bookingId) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true, tenantId: true, roomId: true, propertyId: true, startDate: true },
  });
  if (!booking) throw new AppError("Booking not found", 404);

  const me = await prisma.studentPreference.findUnique({
    where: { userId: booking.tenantId },
    select: { lifestyle: true, allowMatching: true, completedAt: true },
  });

  const occupants = await prisma.booking.findMany({
    where: occupyingBookingsWhere({ roomId: booking.roomId, id: { not: booking.id }, tenantId: { not: booking.tenantId } }),
    select: { tenantId: true, tenant: { select: { firstName: true, lastName: true } } },
  });

  const base = {
    bookingId: booking.id,
    roomId: booking.roomId,
    occupants: occupants.length,
  };

  if (!me?.completedAt || !me.lifestyle) return { ...base, available: false, reason: "no_answers", score: null, people: [] };
  if (me.allowMatching === false) return { ...base, available: false, reason: "not_allowed", score: null, people: [] };

  const lifestyles = await consentingLifestyles(occupants.map((o) => o.tenantId));
  const others = occupants.filter((o) => lifestyles.has(o.tenantId)).map((o) => ({ id: o.tenantId, lifestyle: lifestyles.get(o.tenantId) }));
  const result = compareWithRoom(me.lifestyle, others);
  const scoreById = new Map(result.perPerson.map((p) => [p.id, p]));

  return {
    ...base,
    available: true,
    reason: null,
    score: result.score,
    dealbreaker: result.dealbreaker,
    people: occupants.map((o) => {
      const p = scoreById.get(o.tenantId);
      return {
        name: `${o.tenant.firstName} ${String(o.tenant.lastName || "").charAt(0)}.`.trim(),
        score: p?.score ?? null,
        dealbreaker: p?.dealbreaker ?? false,
        differences: p?.differences ?? [],
        answered: Boolean(p),
      };
    }),
  };
}
