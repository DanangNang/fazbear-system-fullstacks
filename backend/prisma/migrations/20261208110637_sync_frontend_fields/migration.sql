/*
  Warnings:

  - You are about to drop the column `description` on the `Animatronic` table. All the data in the column will be lost.
  - You are about to drop the column `series` on the `Animatronic` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Animatronic" DROP COLUMN "description",
DROP COLUMN "series",
ADD COLUMN     "behaviorNote" TEXT,
ADD COLUMN     "isPossessed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "seriesGame" TEXT,
ADD COLUMN     "threatLevel" INTEGER NOT NULL DEFAULT 1;
