/*
  Warnings:

  - The `status` column on the `Contract` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `status` column on the `contract_signers` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - A unique constraint covering the columns `[phone]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[cpfCnpj]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `cpfCnpj` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ContractStatus" AS ENUM ('DRAFT', 'PENDING', 'SIGNED');

-- CreateEnum
CREATE TYPE "SignerStatus" AS ENUM ('PENDING', 'SIGNED');

-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "pdfPath" TEXT,
DROP COLUMN "status",
ADD COLUMN     "status" "ContractStatus" NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "confirmed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "confirmedAt" TIMESTAMP(3),
ADD COLUMN     "cpfCnpj" TEXT NOT NULL,
ADD COLUMN     "oneOffCredits" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "planCredits" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "planCreditsResetAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "contract_signers" ADD COLUMN     "email_token" TEXT,
ADD COLUMN     "email_token_exp" TIMESTAMP(3),
DROP COLUMN "status",
ADD COLUMN     "status" "SignerStatus" NOT NULL DEFAULT 'PENDING';

-- CreateTable
CREATE TABLE "user_templates" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TemplateFieldDetection" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "templateId" TEXT,
    "hash" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "suggestion" TEXT NOT NULL,
    "detected" TEXT,
    "confidence" DOUBLE PRECISION,
    "snippet" TEXT,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TemplateFieldDetection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_templates_userId_idx" ON "user_templates"("userId");

-- CreateIndex
CREATE INDEX "TemplateFieldDetection_userId_idx" ON "TemplateFieldDetection"("userId");

-- CreateIndex
CREATE INDEX "TemplateFieldDetection_hash_idx" ON "TemplateFieldDetection"("hash");

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "User_cpfCnpj_key" ON "User"("cpfCnpj");

-- AddForeignKey
ALTER TABLE "user_templates" ADD CONSTRAINT "user_templates_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
