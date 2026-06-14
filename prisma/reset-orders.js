// One-shot cleanup: removes every order + order item and resets the
// ORD-XXXXXX counter so the next real order starts at ORD-000001.
// Run: node prisma/reset-orders.js

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { PrismaClient } from "../lib/generated/prisma/index.js";

const prisma = new PrismaClient();

async function main() {
  const before = await prisma.order.count();
  await prisma.orderItem.deleteMany({});
  const { count } = await prisma.order.deleteMany({});
  await prisma.orderCounter.upsert({
    where: { id: 1 },
    update: { value: 0 },
    create: { id: 1, value: 0 },
  });
  console.log(`Removed ${count} order(s) (had ${before}). Counter reset to 0.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
