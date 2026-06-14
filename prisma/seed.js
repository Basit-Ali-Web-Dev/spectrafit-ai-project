import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { PrismaClient } from "../lib/generated/prisma/index.js";
import bcrypt from "bcryptjs";
import { TRY_ON_FRAMES } from "../lib/tryOnCatalog.js";

const prisma = new PrismaClient();

// Map the verbose marketing categories from tryOnCatalog (Pilot Sunglasses,
// Everyday Optical, Premium Sunglasses, Performance Sunglasses, etc.) into
// a small canonical set so the shop's category filter doesn't end up with
// 12 buckets of count=1. Falls back to Optical for anything unrecognized.
function canonicalCategory(verbose) {
  if (!verbose) return "Optical";
  const s = verbose.toLowerCase();
  if (s.includes("performance") || s.includes("sport") || s.includes("wrap")) return "Sport";
  if (s.includes("sun")) return "Sunglasses";
  if (s.includes("fashion") || s.includes("creative") || s.includes("statement")) return "Fashion";
  return "Optical";
}

async function main() {
  // 1. Admin user
  const adminEmail = "admin@spectrafit.local";
  const adminPassword = "admin123";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN", passwordHash, name: "Site Admin" },
    create: {
      name: "Site Admin",
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
    },
  });

  // 2. Order counter
  await prisma.orderCounter.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, value: 0 },
  });

  // 3. Products — one row per try-on frame.
  let productsAdded = 0;
  for (const frame of TRY_ON_FRAMES) {
    if (typeof frame.price !== "number") continue;
    const data = {
      slug: frame.id,
      name: frame.name,
      description: frame.description ?? "",
      price: frame.price,
      category: canonicalCategory(frame.category),
      tag: frame.tag ?? null,
      glbSrc: frame.glbSrc ?? null,
      previewSrc: frame.previewSrc ?? null,
      assetSrc: frame.assetSrc ?? null,
      styleFamily: frame.styleFamily ?? null,
      frameShape: frame.frameShape ?? null,
      lensType: frame.lensType ?? null,
      material: frame.material ?? null,
      fit: frame.fit ?? null,
      bridgeFit: frame.bridgeFit ?? null,
      bestFaceShapes: frame.bestFaceShapes
        ? JSON.stringify(frame.bestFaceShapes)
        : null,
      occasions: frame.occasions ? JSON.stringify(frame.occasions) : null,
      styleKeywords: frame.styleKeywords
        ? JSON.stringify(frame.styleKeywords)
        : null,
      recommendationSummary: frame.recommendationSummary ?? null,
      trendScore: frame.recommendation?.trendBase ?? 50,
    };
    await prisma.product.upsert({
      where: { slug: frame.id },
      // Keep stock + active untouched on re-seed so manual admin edits stick.
      update: {
        name: data.name,
        description: data.description,
        price: data.price,
        category: data.category,
        tag: data.tag,
        glbSrc: data.glbSrc,
        previewSrc: data.previewSrc,
        assetSrc: data.assetSrc,
        styleFamily: data.styleFamily,
        frameShape: data.frameShape,
        lensType: data.lensType,
        material: data.material,
        fit: data.fit,
        bridgeFit: data.bridgeFit,
        bestFaceShapes: data.bestFaceShapes,
        occasions: data.occasions,
        styleKeywords: data.styleKeywords,
        recommendationSummary: data.recommendationSummary,
        trendScore: data.trendScore,
      },
      create: { ...data, stock: 10, active: true },
    });
    productsAdded++;
  }

  console.log("Seed complete.");
  console.log(`  Admin login: ${adminEmail} / ${adminPassword}`);
  console.log(`  Products upserted: ${productsAdded}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
