/*
  Warnings:

  - You are about to drop the `Payment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ReturnedItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Sale` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SaleItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SaleReturn` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "StoreType" AS ENUM ('REGULAR', 'LOGISTICS');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('MANAGER', 'EMPLOYEE');

-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_saleId_fkey";

-- DropForeignKey
ALTER TABLE "ReturnedItem" DROP CONSTRAINT "ReturnedItem_saleItemId_fkey";

-- DropForeignKey
ALTER TABLE "ReturnedItem" DROP CONSTRAINT "ReturnedItem_saleReturnId_fkey";

-- DropForeignKey
ALTER TABLE "SaleItem" DROP CONSTRAINT "SaleItem_saleId_fkey";

-- DropForeignKey
ALTER TABLE "SaleReturn" DROP CONSTRAINT "SaleReturn_saleId_fkey";

-- DropTable
DROP TABLE "Payment";

-- DropTable
DROP TABLE "ReturnedItem";

-- DropTable
DROP TABLE "Sale";

-- DropTable
DROP TABLE "SaleItem";

-- DropTable
DROP TABLE "SaleReturn";

-- DropEnum
DROP TYPE "PaymentMethod";

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'EMPLOYEE',
    "storeId" INTEGER,
    "headOfficeId" INTEGER,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HeadOffice" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "adresse" TEXT NOT NULL,

    CONSTRAINT "HeadOffice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Store" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "adresse" TEXT NOT NULL,
    "type" "StoreType" NOT NULL DEFAULT 'REGULAR',
    "headOfficeId" INTEGER NOT NULL,

    CONSTRAINT "Store_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_headOfficeId_fkey" FOREIGN KEY ("headOfficeId") REFERENCES "HeadOffice"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Store" ADD CONSTRAINT "Store_headOfficeId_fkey" FOREIGN KEY ("headOfficeId") REFERENCES "HeadOffice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
