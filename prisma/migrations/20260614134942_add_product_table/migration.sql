-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" REAL NOT NULL,
    "category" TEXT NOT NULL,
    "tag" TEXT,
    "glbSrc" TEXT,
    "previewSrc" TEXT,
    "assetSrc" TEXT,
    "styleFamily" TEXT,
    "frameShape" TEXT,
    "lensType" TEXT,
    "material" TEXT,
    "fit" TEXT,
    "bridgeFit" TEXT,
    "bestFaceShapes" TEXT,
    "occasions" TEXT,
    "styleKeywords" TEXT,
    "recommendationSummary" TEXT,
    "trendScore" INTEGER NOT NULL DEFAULT 50,
    "stock" INTEGER NOT NULL DEFAULT 10,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE INDEX "Product_category_idx" ON "Product"("category");

-- CreateIndex
CREATE INDEX "Product_active_idx" ON "Product"("active");
