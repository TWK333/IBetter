BEGIN;
CREATE UNIQUE INDEX "Company_userId_tin_key" ON "Company"("userId", "tin");
DROP INDEX "Company_tin_key";
CREATE UNIQUE INDEX "Company_userId_ssmRegistrationNo_key" ON "Company"("userId", "ssmRegistrationNo");
CREATE UNIQUE INDEX "Invoice_userId_invoiceNo_key" ON "Invoice"("userId", "invoiceNo");
CREATE INDEX "Invoice_userId_issueDate_id_idx" ON "Invoice"("userId", "issueDate", "id");
DROP INDEX "Company_ssmRegistrationNo_key";
DROP INDEX "Invoice_invoiceNo_key";
COMMIT;
