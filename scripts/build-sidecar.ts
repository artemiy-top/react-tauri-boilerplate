import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";

const serverEntry = "./build/server/index.js";

if (!existsSync(serverEntry)) {
  console.error(`${serverEntry} не найден. Сначала выполните: bun run build`);
  process.exit(1);
}

const triple = Bun.spawnSync(["rustc", "--print", "host-tuple"])
  .stdout.toString()
  .trim();

if (!triple) {
  console.error("Не удалось определить target triple через rustc.");
  process.exit(1);
}

const extension = process.platform === "win32" ? ".exe" : "";
const outDir = "src-tauri/binaries";
const outfile = `${outDir}/rr-server-${triple}${extension}`;

await mkdir(outDir, { recursive: true });

const build = Bun.spawnSync(
  [
    "bun",
    "build",
    "--compile",
    "--target",
    "bun",
    serverEntry,
    "--outfile",
    outfile,
  ],
  {
    env: { ...process.env, NODE_ENV: "production" },
    stdout: "inherit",
    stderr: "inherit",
  },
);

if (build.exitCode !== 0) {
  process.exit(build.exitCode ?? 1);
}

console.log(`Sidecar собран: ${outfile}`);
