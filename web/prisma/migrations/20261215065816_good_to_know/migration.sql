-- CreateEnum
CREATE TYPE "FitnessLevel" AS ENUM ('EASY', 'MODERATE', 'CHALLENGING');

-- AlterTable
ALTER TABLE "Tour" ADD COLUMN     "accessibility" TEXT,
ADD COLUMN     "activityNote" TEXT,
ADD COLUMN     "fitnessLevel" "FitnessLevel",
ADD COLUMN     "goodToKnow" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "minAge" INTEGER,
ADD COLUMN     "pickupInfo" TEXT,
ADD COLUMN     "whatToBring" TEXT[] DEFAULT ARRAY[]::TEXT[];
