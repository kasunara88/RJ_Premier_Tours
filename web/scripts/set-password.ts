/**
 * Create a team (admin) account with a password, or change its password.
 * This is the only way to get a password: the website has no sign-up for it.
 *
 *   npm run set-password -- you@example.com            → asks for the password (hidden)
 *   npm run set-password -- you@example.com --remove   → turns password sign-in off for that account
 *
 * The account becomes ADMIN. Google / email-link sign-in keep working for the same email.
 */
import "dotenv/config";
import { createInterface } from "node:readline";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword, MIN_PASSWORD_LENGTH } from "../src/lib/password";

const email = process.argv[2]?.trim().toLowerCase();
const remove = process.argv.includes("--remove");
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage: npm run set-password -- you@example.com");
  process.exit(1);
}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

/** Reads one line; hides what's typed when run in a terminal. Piped input (for tests) is read as-is. */
function ask(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
    if (process.stdin.isTTY) {
      // Print the question once, then swallow the echo of every key.
      process.stdout.write(question);
      (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = () => {};
      rl.question("", (answer) => {
        process.stdout.write("\n");
        rl.close();
        resolve(answer);
      });
    } else {
      rl.once("line", (answer) => {
        rl.close();
        resolve(answer);
      });
    }
  });
}

async function main() {
  const existing = await db.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });

  if (remove) {
    if (!existing) return console.log(`No account with email ${email}.`);
    await db.user.update({ where: { id: existing.id }, data: { passwordHash: null, failedLogins: 0, lockedUntil: null } });
    await db.session.deleteMany({ where: { userId: existing.id } });
    return console.log(`Password sign-in turned off for ${email}, and it was signed out everywhere.`);
  }

  const password = await ask(`New password for ${email} (at least ${MIN_PASSWORD_LENGTH} characters): `);
  if (password.length < MIN_PASSWORD_LENGTH) {
    console.error(`Too short. Use at least ${MIN_PASSWORD_LENGTH} characters (a few words together is easy to remember).`);
    process.exitCode = 1;
    return;
  }
  if (process.stdin.isTTY) {
    const again = await ask("Type it again: ");
    if (again !== password) {
      console.error("The two passwords don't match. Nothing was changed.");
      process.exitCode = 1;
      return;
    }
  }

  const passwordHash = await hashPassword(password);
  if (existing) {
    await db.user.update({
      where: { id: existing.id },
      data: { passwordHash, role: "ADMIN", failedLogins: 0, lockedUntil: null },
    });
    // A new password signs the account out everywhere else.
    await db.session.deleteMany({ where: { userId: existing.id } });
    console.log(`Password updated for ${email} (admin). Other devices were signed out.`);
  } else {
    await db.user.create({ data: { email, passwordHash, role: "ADMIN" } });
    console.log(`Team account created for ${email} (admin).`);
  }
  console.log("Sign in at /sign-in → \"RJ team? Sign in with password\".");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
