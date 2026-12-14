import { prisma } from "../config/prisma/PrismaService.js";

const MAX_CLOCK_SKEW_MS = 24 * 60 * 60 * 1000;

/**
 * Store a batch of behaviour events. Fire-and-forget from the client's point
 * of view: bad rows are dropped, never block the page.
 */
export async function trackEventsService({ userId, anonymousId, events }) {
  const now = Date.now();

  const rows = events.map((e) => {
    // Trust the client's timestamp only if it is close to now (batched/offline sends)
    let createdAt = new Date(now);
    if (e.at) {
      const t = Date.parse(e.at);
      if (!Number.isNaN(t) && Math.abs(now - t) < MAX_CLOCK_SKEW_MS) createdAt = new Date(t);
    }

    return {
      userId: userId || null,
      anonymousId: anonymousId || null,
      type: e.type,
      propertyId: e.propertyId || null,
      source: e.source || null,
      metadata: e.metadata ?? undefined,
      createdAt,
    };
  });

  const result = await prisma.userEvent.createMany({ data: rows });
  return result.count;
}
