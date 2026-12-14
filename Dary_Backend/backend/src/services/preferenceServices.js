import { prisma } from "../config/prisma/PrismaService.js";

const PUBLIC_FIELDS = {
  university: true,
  studyYear: true,
  budgetMin: true,
  budgetMax: true,
  roomPreference: true,
  maxDistanceKm: true,
  mustHaveAmenities: true,
  stayDuration: true,
  lifestyle: true,
  allowMatching: true,
  questionnaireVersion: true,
  completedAt: true,
  skippedAt: true,
  updatedAt: true,
};

export async function getMyPreferenceService(userId) {
  return prisma.studentPreference.findUnique({
    where: { userId },
    select: PUBLIC_FIELDS,
  });
}

export async function upsertMyPreferenceService(userId, data) {
  const now = new Date();
  const payload = { ...data, completedAt: now, skippedAt: null };

  return prisma.studentPreference.upsert({
    where: { userId },
    create: { userId, ...payload },
    update: payload,
    select: PUBLIC_FIELDS,
  });
}

// "Later": remember the choice so we don't keep asking, without storing any answers.
export async function skipMyPreferenceService(userId) {
  return prisma.studentPreference.upsert({
    where: { userId },
    create: { userId, skippedAt: new Date() },
    update: { skippedAt: new Date() },
    select: PUBLIC_FIELDS,
  });
}

// The student can wipe their answers completely.
export async function deleteMyPreferenceService(userId) {
  await prisma.studentPreference.deleteMany({ where: { userId } });
}
