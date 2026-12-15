-- AlterTable
ALTER TABLE "Tour" ADD COLUMN     "groupPrices" DECIMAL(10,2)[] DEFAULT ARRAY[]::DECIMAL(10,2)[];
