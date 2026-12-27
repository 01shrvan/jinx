import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import postgres from "postgres";
import sharp from "sharp";

const IMAGES = "public/landing";
const OUTPUT = "src/components/landing/recording.json";

process.loadEnvFile(".env.local");
const checkId = process.argv[2];
const sql = postgres(process.env.DATABASE_URL);

const [check] = await sql`
  select ideas.text, checks.finished_at
  from checks join ideas on ideas.id = checks.idea_id
  where checks.id = ${checkId} and checks.status = 'done'`;
if (!check) {
  console.error("No finished check with that id");
  process.exit(1);
}

const rows = await sql`
  select type, data from events where check_id = ${checkId} order by seq`;
const events = rows.map(({ type, data }) => ({ type, ...data }));
const screenshots = new Set(
  events.map((event) => event.site?.screenshot).filter(Boolean),
);

await mkdir(IMAGES, { recursive: true });
for (const file of await readdir(IMAGES)) await rm(join(IMAGES, file));

const folder = process.env.SHOTS_DIR || ".data/screenshots";
for (const id of screenshots) {
  await sharp(join(folder, `${id}.jpg`))
    .resize(640)
    .jpeg({ quality: 72, mozjpeg: true })
    .toFile(join(IMAGES, `${id}.jpg`));
}

for (const { site } of events) {
  if (site?.screenshot) site.screenshot += ".jpg";
}

const recording = { idea: check.text, date: check.finished_at, events };
await writeFile(OUTPUT, JSON.stringify(recording, null, 2) + "\n");
console.log(`${events.length} events, ${screenshots.size} pictures`);
await sql.end();
