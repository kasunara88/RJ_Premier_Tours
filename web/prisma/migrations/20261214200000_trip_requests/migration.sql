-- CreateEnum
CREATE TYPE "TripRequestStatus" AS ENUM ('NEW', 'IN_PROGRESS', 'QUOTED', 'BOOKED', 'CLOSED');

-- CreateTable
CREATE TABLE "TripRequest" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "status" "TripRequestStatus" NOT NULL DEFAULT 'NEW',
    "userId" TEXT,
    "startDate" DATE,
    "endDate" DATE,
    "travelMonth" TEXT,
    "nights" INTEGER,
    "adults" INTEGER NOT NULL,
    "children" INTEGER NOT NULL DEFAULT 0,
    "childAges" TEXT,
    "places" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "suggestPlaces" BOOLEAN NOT NULL DEFAULT false,
    "interests" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "hotelLevel" TEXT NOT NULL,
    "pace" TEXT NOT NULL,
    "budget" TEXT,
    "leadName" TEXT NOT NULL,
    "leadEmail" TEXT NOT NULL,
    "leadPhone" TEXT NOT NULL,
    "leadCountry" TEXT,
    "notes" TEXT,
    "adminNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TripRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TripRequest_reference_key" ON "TripRequest"("reference");

-- CreateIndex
CREATE INDEX "TripRequest_status_createdAt_idx" ON "TripRequest"("status", "createdAt");

-- CreateIndex
CREATE INDEX "TripRequest_leadEmail_createdAt_idx" ON "TripRequest"("leadEmail", "createdAt");

-- AddForeignKey
ALTER TABLE "TripRequest" ADD CONSTRAINT "TripRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

