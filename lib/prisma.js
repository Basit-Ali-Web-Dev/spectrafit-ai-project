import { PrismaClient } from "./generated/prisma";

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__spectrafit_prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__spectrafit_prisma = prisma;
}
