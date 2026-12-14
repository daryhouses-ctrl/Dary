-- Smart suggestions, phase 1: questionnaire answers + behaviour events.
-- Additive only: two new tables, no change to existing data.

-- CreateTable
CREATE TABLE "student_preferences" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "university" TEXT,
    "study_year" INTEGER,
    "budget_min" INTEGER,
    "budget_max" INTEGER,
    "room_preference" TEXT,
    "max_distance_km" DOUBLE PRECISION,
    "must_have_amenities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "stay_duration" TEXT,
    "lifestyle" JSONB,
    "allow_matching" BOOLEAN NOT NULL DEFAULT true,
    "questionnaire_version" INTEGER NOT NULL DEFAULT 1,
    "completed_at" TIMESTAMP(3),
    "skipped_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_events" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "anonymous_id" TEXT,
    "type" TEXT NOT NULL,
    "property_id" TEXT,
    "source" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "student_preferences_user_id_key" ON "student_preferences"("user_id");

-- CreateIndex
CREATE INDEX "student_preferences_university_idx" ON "student_preferences"("university");

-- CreateIndex
CREATE INDEX "user_events_user_id_created_at_idx" ON "user_events"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "user_events_anonymous_id_created_at_idx" ON "user_events"("anonymous_id", "created_at");

-- CreateIndex
CREATE INDEX "user_events_property_id_type_idx" ON "user_events"("property_id", "type");

-- CreateIndex
CREATE INDEX "user_events_type_created_at_idx" ON "user_events"("type", "created_at");

-- AddForeignKey
ALTER TABLE "student_preferences" ADD CONSTRAINT "student_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_events" ADD CONSTRAINT "user_events_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
