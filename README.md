# ApexVolt BMS — Business Management System & Corporate Portal

Full-stack Business Management System & Public Corporate Website built with **Next.js (App Router)**, **Tailwind CSS v4**, **TypeScript**, **Prisma ORM**, **Neon PostgreSQL**, and **Better Auth**.

## Setup & Run

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the Public Website, or [http://localhost:3000/login](http://localhost:3000/login) for the BMS Portal.

### Demo Accounts (Seeded)
- **Admin**: `admin@apexvolt.in` / `password123`
- **Staff**: `staff@apexvolt.in` / `password123`
