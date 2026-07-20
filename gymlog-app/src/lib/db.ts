/**
 * Prisma client singleton.
 *
 * In development, Next.js hot-reloads modules which would otherwise create
 * a new PrismaClient (and new DB connection pool) on every reload. We cache
 * the instance on the Node global object to prevent connection exhaustion.
 */
import { PrismaClient } from '@prisma/client';

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma: PrismaClient =
  global.__prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error']
  });

if (process.env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}

export default prisma;
