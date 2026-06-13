import { prisma } from "./prisma";

// Atomically increments the single-row OrderCounter and returns the formatted
// order number (ORD-000001, ORD-000002, ...). Safe to call inside a transaction.
export async function nextOrderNumber(client = prisma) {
  const counter = await client.orderCounter.upsert({
    where: { id: 1 },
    update: { value: { increment: 1 } },
    create: { id: 1, value: 1 },
  });
  return `ORD-${String(counter.value).padStart(6, "0")}`;
}
