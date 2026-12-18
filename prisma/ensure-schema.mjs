import { execSync } from "node:child_process";

const hasDb = Boolean(process.env.DATABASE_URL);
const isVercelProd = process.env.VERCEL === "1" && process.env.VERCEL_ENV === "production";

if (!hasDb || !isVercelProd) {
  console.log("Skipping prisma db push (non-production build or DATABASE_URL unset).");
  process.exit(0);
}

console.log("Syncing Prisma schema to production PostgreSQL database...");
try {
  execSync("npx prisma db push", { stdio: "inherit" });
  console.log("Prisma schema synced.");
} catch (error) {
  console.error("Failed to sync Prisma schema:", error);
  process.exit(1);
}
