import { execSync } from "node:child_process";

const { NEON_DATABASE_URL_UNPOOLED, VERCEL_ENV } = process.env;
const run = (command, env = process.env) =>
  execSync(command, { stdio: "inherit", env });

if (VERCEL_ENV === "production") {
  run("tsx src/db/migrate.ts", {
    ...process.env,
    NEON_DATABASE_URL: NEON_DATABASE_URL_UNPOOLED,
  });
}
run("next build");
