-- CreateEnum
CREATE TYPE "TransferStatus" AS ENUM ('NEW', 'CONFIRMED', 'DONE', 'CANCELLED');

-- CreateTable
CREATE TABLE "TransferRequest" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "status" "TransferStatus" NOT NULL DEFAULT 'NEW',
    "userId" TEXT,
    "airport" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "place" TEXT NOT NULL,
    "pickupAt" TIMESTAMP(3) NOT NULL,
    "flight" TEXT,
    "passengers" INTEGER NOT NULL,
    "luggage" TEXT,
    "vehicle" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'USD',
    "address" TEXT,
    "leadName" TEXT NOT NULL,
    "leadEmail" TEXT NOT NULL,
    "leadPhone" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TransferRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TransferRequest_reference_key" ON "TransferRequest"("reference");

-- CreateIndex
CREATE INDEX "TransferRequest_status_pickupAt_idx" ON "TransferRequest"("status", "pickupAt");

-- CreateIndex
CREATE INDEX "TransferRequest_leadEmail_createdAt_idx" ON "TransferRequest"("leadEmail", "createdAt");

-- AddForeignKey
ALTER TABLE "TransferRequest" ADD CONSTRAINT "TransferRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
