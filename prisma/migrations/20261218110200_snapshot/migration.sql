-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Snapshot" (
    "edition" INTEGER NOT NULL,
    "digest" TEXT NOT NULL,
    "manifest" JSONB NOT NULL,
    "coverage" JSONB NOT NULL,
    "sources" JSONB NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Snapshot_pkey" PRIMARY KEY ("edition")
);

-- CreateTable
CREATE TABLE "Place" (
    "edition" INTEGER NOT NULL,
    "psgc" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "parent" TEXT,
    "data" JSONB NOT NULL,

    CONSTRAINT "Place_pkey" PRIMARY KEY ("edition","psgc")
);

-- CreateTable
CREATE TABLE "Boundary" (
    "edition" INTEGER NOT NULL,
    "filename" TEXT NOT NULL,
    "data" JSONB NOT NULL,

    CONSTRAINT "Boundary_pkey" PRIMARY KEY ("edition","filename")
);

-- CreateTable
CREATE TABLE "WeatherGrid" (
    "edition" INTEGER NOT NULL,
    "grid" INTEGER NOT NULL,
    "data" JSONB NOT NULL,

    CONSTRAINT "WeatherGrid_pkey" PRIMARY KEY ("edition","grid")
);

-- CreateTable
CREATE TABLE "PlaceWeather" (
    "edition" INTEGER NOT NULL,
    "psgc" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "grid" INTEGER,
    "data" JSONB NOT NULL,

    CONSTRAINT "PlaceWeather_pkey" PRIMARY KEY ("edition","psgc")
);

-- CreateTable
CREATE TABLE "FloodIncident" (
    "edition" INTEGER NOT NULL,
    "seq" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "location" TEXT NOT NULL,
    "psgc" TEXT,
    "data" JSONB NOT NULL,

    CONSTRAINT "FloodIncident_pkey" PRIMARY KEY ("edition","seq")
);

-- AddForeignKey
ALTER TABLE "Place" ADD CONSTRAINT "Place_edition_fkey" FOREIGN KEY ("edition") REFERENCES "Snapshot"("edition") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Boundary" ADD CONSTRAINT "Boundary_edition_fkey" FOREIGN KEY ("edition") REFERENCES "Snapshot"("edition") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeatherGrid" ADD CONSTRAINT "WeatherGrid_edition_fkey" FOREIGN KEY ("edition") REFERENCES "Snapshot"("edition") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlaceWeather" ADD CONSTRAINT "PlaceWeather_edition_fkey" FOREIGN KEY ("edition") REFERENCES "Snapshot"("edition") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlaceWeather" ADD CONSTRAINT "PlaceWeather_edition_psgc_fkey" FOREIGN KEY ("edition", "psgc") REFERENCES "Place"("edition", "psgc") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlaceWeather" ADD CONSTRAINT "PlaceWeather_edition_grid_fkey" FOREIGN KEY ("edition", "grid") REFERENCES "WeatherGrid"("edition", "grid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FloodIncident" ADD CONSTRAINT "FloodIncident_edition_fkey" FOREIGN KEY ("edition") REFERENCES "Snapshot"("edition") ON DELETE RESTRICT ON UPDATE CASCADE;
