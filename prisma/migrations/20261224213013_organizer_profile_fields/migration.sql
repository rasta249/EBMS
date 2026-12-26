/*
  Warnings:

  - Added the required column `organizationName` to the `OrganizerProfile` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "OrganizerProfile" ADD COLUMN     "organizationName" TEXT NOT NULL,
ADD COLUMN     "phone" TEXT;
