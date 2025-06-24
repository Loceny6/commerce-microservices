-- CreateIndex
CREATE INDEX "Payment_saleId_idx" ON "Payment"("saleId");

-- CreateIndex
CREATE INDEX "ReplenishmentRequest_storeId_idx" ON "ReplenishmentRequest"("storeId");

-- CreateIndex
CREATE INDEX "ReplenishmentRequest_productId_idx" ON "ReplenishmentRequest"("productId");

-- CreateIndex
CREATE INDEX "ReplenishmentRequest_productId_storeId_idx" ON "ReplenishmentRequest"("productId", "storeId");

-- CreateIndex
CREATE INDEX "Return_saleId_idx" ON "Return"("saleId");

-- CreateIndex
CREATE INDEX "Sale_storeId_idx" ON "Sale"("storeId");

-- CreateIndex
CREATE INDEX "Sale_date_idx" ON "Sale"("date");

-- CreateIndex
CREATE INDEX "Sale_storeId_date_idx" ON "Sale"("storeId", "date");

-- CreateIndex
CREATE INDEX "SaleItem_saleId_idx" ON "SaleItem"("saleId");
