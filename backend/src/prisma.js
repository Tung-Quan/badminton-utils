import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { neonConfig } from '@neondatabase/serverless';
import ws from 'ws';

// Ensure WebSocket constructor is configured for the serverless driver
neonConfig.webSocketConstructor = ws;

// Build the adapter for Prisma to use Neon serverless driver
const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });

// Reuse client in development to avoid too many connections
const globalForPrisma = globalThis;
const prisma = globalForPrisma.__prismaClient || new PrismaClient({ adapter });

if (process.env.NODE_ENV === 'development') globalForPrisma.__prismaClient = prisma;

export default prisma;
