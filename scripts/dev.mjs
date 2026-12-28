import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { connect } from "node:net";
import { homedir } from "node:os";
import { join } from "node:path";
import EmbeddedPostgres from "embedded-postgres";

const PORT = process.env.PORT || "3400";
const DB_PORT = 54329;

function isPortBusy(port) {
  return new Promise((resolve) => {
    const socket = connect(Number(port), "127.0.0.1");
    socket.on("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.on("error", () => resolve(false));
  });
}

if (await isPortBusy(PORT)) {
  console.log(`Jinx is already running. Open http://localhost:${PORT}`);
  process.exit(0);
}

const appData = process.env.LOCALAPPDATA || join(homedir(), ".local", "share");
const databaseDir = join(appData, "jinx", "postgres");

if (!existsSync(".env.local")) {
  writeFileSync(
    ".env.local",
    [
      `DATABASE_URL=postgres://jinx:jinx@127.0.0.1:${DB_PORT}/jinx`,
      `BETTER_AUTH_SECRET=${randomBytes(32).toString("hex")}`,
      `BETTER_AUTH_URL=http://localhost:${PORT}`,
      "",
    ].join("\n"),
  );
}

for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const [name, ...rest] = line.split("=");
  if (name && !(name in process.env)) process.env[name] = rest.join("=");
}

const wantsLocalDatabase = process.env.DATABASE_URL?.includes(`:${DB_PORT}/`);
const usesLocalDatabase = wantsLocalDatabase && !(await isPortBusy(DB_PORT));
const postgres = new EmbeddedPostgres({
  databaseDir,
  user: "jinx",
  password: "jinx",
  port: DB_PORT,
  persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  onLog: () => undefined,
});

if (usesLocalDatabase) {
  const isNew = !existsSync(join(databaseDir, "PG_VERSION"));
  if (isNew) await postgres.initialise();
  await postgres.start();
  if (isNew) await postgres.createDatabase("jinx");
}

const node = (args) =>
  spawn(process.execPath, args, { stdio: "inherit", env: process.env });

const NEXT = "node_modules/next/dist/bin/next";
const TSX = "node_modules/tsx/dist/cli.mjs";

const finish = (child) =>
  new Promise((resolve) => child.on("exit", (code) => resolve(code === 0)));

const isReady = await finish(node([TSX, "src/db/migrate.ts"]));
if (!isReady) {
  if (usesLocalDatabase) await postgres.stop();
  process.exit(1);
}

const children = [
  node([NEXT, "dev", "-p", PORT]),
  node([TSX, "watch", "src/worker/index.ts"]),
];

let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill();
  if (usesLocalDatabase) await postgres.stop();
  process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
for (const child of children) child.on("exit", stop);
