-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "bestTime" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "heroKey" TEXT,
ADD COLUMN     "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "tagline" TEXT;

-- AlterTable
ALTER TABLE "Destination" ADD COLUMN     "bestTime" TEXT,
ADD COLUMN     "gettingThere" TEXT,
ADD COLUMN     "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "idealStay" TEXT,
ADD COLUMN     "region" TEXT,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "tagline" TEXT;

