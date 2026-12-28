import { checkIdea } from "../src/engine/check";
import { createModel } from "../src/engine/model";

const startedAt = Date.now();
const result = await checkIdea(process.argv.slice(2).join(" "), {
  model: createModel(),
  onEvent: (event) => {
    if (event.type !== "step" && event.type !== "plan") return;
    const second = Math.round((Date.now() - startedAt) / 1000);
    console.log(second, JSON.stringify(event).slice(0, 220));
  },
});
for (const { name, host, role, state, note, match, proofs } of result.sites) {
  console.log(
    `${role ?? "found"} | ${name} @ ${host} | ${match ?? state} ${note ?? ""} | ${proofs.length}`,
  );
}
console.log(result.verdict, "| gap:", result.gap, `| ${result.seconds}s`);
process.exit(0);
