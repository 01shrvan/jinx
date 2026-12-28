import { readFileSync } from "node:fs";
import { Sandbox } from "@vercel/sandbox";

process.loadEnvFile(".env.local");
const { dependencies } = JSON.parse(readFileSync("package.json", "utf8"));
const version = dependencies["playwright-core"];

const sandbox = await Sandbox.create({
  image: "vercel/sandbox/node:24",
  region: "sin1",
  resources: { vcpus: 4 },
  timeout: 10 * 60_000,
  persistent: false,
});

async function run(command, sudo = false) {
  const { exitCode, stderr } = await sandbox
    .runCommand({ cmd: "sh", args: ["-c", command], sudo })
    .then(async (done) => ({
      exitCode: done.exitCode,
      stderr: await done.stderr(),
    }));
  console.log(`${exitCode === 0 ? "done" : "FAILED"}: ${command.slice(0, 70)}`);
  if (exitCode !== 0) throw new Error(stderr.slice(-600));
}

try {
  await run("mkdir -p /opt/cats && chmod 777 /opt/cats", true);
  await run(`cd /opt/cats && npm init -y && npm install playwright@${version}`);
  await run("cd /opt/cats && npx playwright install-deps chromium", true);
  await run(
    "cd /opt/cats && PLAYWRIGHT_BROWSERS_PATH=/opt/cats/browsers npx playwright install chromium --only-shell",
  );
  const { snapshotId } = await sandbox.snapshot({ expiration: 0 });
  console.log(`CAT_MACHINE=${snapshotId}`);
} catch (error) {
  await sandbox.stop();
  throw error;
}
