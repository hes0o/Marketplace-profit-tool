import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";

const require = createRequire(import.meta.url);
const manifestPath = require.resolve("supabase/package.json");
const manifest = require(manifestPath);
const cli = resolve(dirname(manifestPath), manifest.bin.supabase);
const args = ["gen", "types", "typescript", "--schema", "public"];
if (process.argv[2]) {
  args.push("--workdir", process.argv[2]);
}

const generated = execFileSync(process.execPath, [cli, ...args], {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "inherit"],
});

if (!/^export type Database\b/m.test(generated)) {
  throw new Error("Supabase CLI did not return TypeScript database types.");
}

writeFileSync(new URL("../packages/shared/src/database.types.ts", import.meta.url), generated.trim().replace(/[ \t]+$/gm, "").replace(/\r\n/g, "\n") + "\n");
