-- CreateEnum
CREATE TYPE "location_type" AS ENUM ('VESSEL', 'YARD', 'REPAIR_BAY');

-- CreateEnum
CREATE TYPE "bucket_status" AS ENUM ('DEPLOYED', 'AVAILABLE', 'MAINTENANCE', 'DAMAGED');

-- CreateEnum
CREATE TYPE "audit_event_type" AS ENUM ('CREATED', 'TRANSFER', 'STATUS_UPDATE', 'EDITED', 'ARCHIVED', 'RESTORED');

-- CreateTable
CREATE TABLE "companies" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vessels" (
    "id" SERIAL NOT NULL,
    "company_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "vessel_type" TEXT NOT NULL DEFAULT 'M/V',
    "call_sign" TEXT DEFAULT '',
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vessels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buckets" (
    "id" SERIAL NOT NULL,
    "bucket_code" TEXT NOT NULL,
    "serial_tag" TEXT NOT NULL,
    "bucket_type" TEXT NOT NULL,
    "capacity_m3" DOUBLE PRECISION NOT NULL,
    "tare_weight_kg" INTEGER NOT NULL DEFAULT 0,
    "location_type" "location_type" NOT NULL DEFAULT 'YARD',
    "vessel_id" INTEGER,
    "status" "bucket_status" NOT NULL DEFAULT 'AVAILABLE',
    "condition" TEXT NOT NULL DEFAULT 'Good',
    "notes" TEXT NOT NULL DEFAULT '',
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "buckets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transfer_logs" (
    "id" SERIAL NOT NULL,
    "bucket_id" INTEGER NOT NULL,
    "bucket_code" TEXT NOT NULL,
    "event_type" "audit_event_type" NOT NULL,
    "from_location_type" "location_type",
    "from_vessel_id" INTEGER,
    "from_location_label" TEXT NOT NULL,
    "to_location_type" "location_type" NOT NULL,
    "to_vessel_id" INTEGER,
    "to_location_label" TEXT NOT NULL,
    "transfer_datetime" TIMESTAMP(3) NOT NULL,
    "condition" TEXT NOT NULL,
    "status_after" "bucket_status" NOT NULL,
    "authorized_by" TEXT NOT NULL,
    "remarks" TEXT NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transfer_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "companies_name_key" ON "companies"("name");

-- CreateIndex
CREATE UNIQUE INDEX "companies_code_key" ON "companies"("code");

-- CreateIndex
CREATE INDEX "companies_sort_order_idx" ON "companies"("sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "vessels_name_key" ON "vessels"("name");

-- CreateIndex
CREATE INDEX "vessels_company_id_idx" ON "vessels"("company_id");

-- CreateIndex
CREATE UNIQUE INDEX "buckets_bucket_code_key" ON "buckets"("bucket_code");

-- CreateIndex
CREATE UNIQUE INDEX "buckets_serial_tag_key" ON "buckets"("serial_tag");

-- CreateIndex
CREATE INDEX "buckets_vessel_id_idx" ON "buckets"("vessel_id");

-- CreateIndex
CREATE INDEX "buckets_status_idx" ON "buckets"("status");

-- CreateIndex
CREATE INDEX "buckets_location_type_idx" ON "buckets"("location_type");

-- CreateIndex
CREATE INDEX "transfer_logs_bucket_id_idx" ON "transfer_logs"("bucket_id");

-- CreateIndex
CREATE INDEX "transfer_logs_from_vessel_id_idx" ON "transfer_logs"("from_vessel_id");

-- CreateIndex
CREATE INDEX "transfer_logs_to_vessel_id_idx" ON "transfer_logs"("to_vessel_id");

-- CreateIndex
CREATE INDEX "transfer_logs_transfer_datetime_idx" ON "transfer_logs"("transfer_datetime" DESC);

-- AddForeignKey
ALTER TABLE "vessels" ADD CONSTRAINT "vessels_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buckets" ADD CONSTRAINT "buckets_vessel_id_fkey" FOREIGN KEY ("vessel_id") REFERENCES "vessels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transfer_logs" ADD CONSTRAINT "transfer_logs_bucket_id_fkey" FOREIGN KEY ("bucket_id") REFERENCES "buckets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transfer_logs" ADD CONSTRAINT "transfer_logs_from_vessel_id_fkey" FOREIGN KEY ("from_vessel_id") REFERENCES "vessels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transfer_logs" ADD CONSTRAINT "transfer_logs_to_vessel_id_fkey" FOREIGN KEY ("to_vessel_id") REFERENCES "vessels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
