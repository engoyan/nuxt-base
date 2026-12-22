#!/usr/bin/env node
/**
 * Starts PocketBase + Nuxt dev server together in one terminal with
 * auto-generated `.env` admin credentials, superuser upsert, colorized logs,
 * and clean Ctrl+C shutdown.
 */
import { spawn, spawnSync } from "node:child_process";
import { ensureEnv, syncPocketBaseSuperuser } from "./init-env.mjs";

const root = process.cwd();
const fileEnv = ensureEnv();

// Populate process.env without overwriting explicit shell overrides
for (const [k, v] of Object.entries(fileEnv)) {
  if (!(k in process.env)) process.env[k] = v;
}

const pbPort = process.env.NUXT_PUBLIC_POCKETBASE_PORT || "8090";
const children = [];

function runPrefixed(label, colorCode, cmd, args) {
  const child = spawn(cmd, args, {
    cwd: root,
    env: process.env,
    stdio: ["inherit", "pipe", "pipe"],
  });
  children.push(child);

  const prefix = `\x1b[${colorCode}m[${label}]\x1b[0m `;
  const pipeLines = (stream, dest) => {
    let buf = "";
    stream.on("data", (chunk) => {
      buf += chunk.toString();
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) dest.write(`${prefix}${line}\n`);
    });
    stream.on("end", () => {
      if (buf) dest.write(`${prefix}${buf}\n`);
    });
  };
  pipeLines(child.stdout, process.stdout);
  pipeLines(child.stderr, process.stderr);
  return child;
}

const hasPb = spawnSync("which", ["pocketbase"], { stdio: "ignore" }).status === 0;
if (hasPb) {
  syncPocketBaseSuperuser(process.env);
  runPrefixed("pb", "36", "pocketbase", [
    "serve",
    "--dir=./.pb_data",
    "--migrationsDir=./pb_migrations",
    `--http=127.0.0.1:${pbPort}`,
  ]);
} else {
  console.warn("\x1b[33m[pb]\x1b[0m pocketbase binary not found on PATH — starting Nuxt only.");
}

const nuxt = runPrefixed("nuxt", "32", "pnpm", ["exec", "nuxt", "dev", ...process.argv.slice(2)]);

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill("SIGTERM");
  }
  setTimeout(() => process.exit(code), 250);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
nuxt.on("exit", (code) => shutdown(code ?? 0));
