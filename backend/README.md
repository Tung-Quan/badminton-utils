# Backend (Neon + Prisma + Express)

This backend is a skeleton for connecting to Neon (serverless Postgres) with Prisma using the Neon serverless adapter.

Important files:
- `prisma/schema.prisma` : DB schema
- `src/prisma.js` : Prisma client configured for Neon serverless driver
- `src/index.js` : Simple Express API (users, sessions, kinhphi)
- `scripts/import-excel.js` : Script to import your uploaded Excel file at `/mnt/data/Tiền cầu lông.xlsx`

Quick start (local):
1. Copy `.env.example` to `.env` and fill `DATABASE_URL` with your Neon **pooled** connection string.
2. Install deps:
   ```bash
   cd backend
   npm install
   ```
3. Generate Prisma client & migrate:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
4. (Optional) Run import script (ensure `/mnt/data/Tiền cầu lông.xlsx` exists):
   ```bash
   node ./scripts/import-excel.js
   ```
5. Start server:
   ```bash
   npm run dev
   ```

Deploy notes:
- Use the **pooled** `DATABASE_URL` for serverless environments.
- Consider using `prisma migrate deploy` in CI for production.
- Set `NODE_ENV=production` on server.
