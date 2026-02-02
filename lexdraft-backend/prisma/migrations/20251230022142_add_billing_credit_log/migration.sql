-- CreateTable
CREATE TABLE "BillingCreditLog" (
    "id" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "credits" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BillingCreditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BillingCreditLog_paymentId_key" ON "BillingCreditLog"("paymentId");

-- CreateIndex
CREATE INDEX "BillingCreditLog_userId_idx" ON "BillingCreditLog"("userId");
