/**
 * Give an existing user the ADMIN role.
 * The person must have signed in once first, so their user row exists.
 * Run: npm run make-admin -- you@example.com
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run make-admin -- you@example.com");
  process.exit(1);
}

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

db.user
  .update({ where: { email }, data: { role: "ADMIN" } })
  .then((u) => console.log(`${u.email} is now an admin.`))
  .catch(() => {
    console.error(`No user with email ${email}. Sign in once first, then run this again.`);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
