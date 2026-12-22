#!/usr/bin/env node
/**
 * Ensures `.env` exists with a generated strong PocketBase admin password,
 * and optionally syncs that superuser into `./.pb_data` via `pocketbase superuser upsert`.
 *
 * Usage:
 *   node scripts/init-env.mjs            # ensure .env with generated password
 *   node scripts/init-env.mjs --sync-pb  # also upsert superuser into ./.pb_data
 */
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const envFile = resolve(root, ".env");
const envExample = resolve(root, ".env.example");

export function generatePassword(length = 20) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@%*-_";
  const bytes = randomBytes(length);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export function parseEnv(text) {
  const map = {};
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq > 0) {
      map[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
    }
  }
  return map;
}

export function ensureEnv() {
  let content = "";
  let created = false;
  let generatedPassword = false;

  if (existsSync(envFile)) {
    content = readFileSync(envFile, "utf-8");
  } else if (existsSync(envExample)) {
    content = readFileSync(envExample, "utf-8");
    created = true;
  } else {
    content = [
      "NUXT_PUBLIC_POCKETBASE_HOST=http://127.0.0.1",
      "NUXT_PUBLIC_POCKETBASE_PORT=8090",
      "",
      "NUXT_POCKETBASE_ADMIN_EMAIL=admin@example.com",
      "NUXT_POCKETBASE_ADMIN_PASSWORD=",
      "",
    ].join("\n");
    created = true;
  }

  const parsed = parseEnv(content);
  const currentPw = parsed.NUXT_POCKETBASE_ADMIN_PASSWORD || "";
  if (!currentPw || currentPw === "changeme123" || currentPw === "CHANGE_ME") {
    const pw = generatePassword(20);
    if (/^NUXT_POCKETBASE_ADMIN_PASSWORD=.*$/m.test(content)) {
      content = content.replace(
        /^NUXT_POCKETBASE_ADMIN_PASSWORD=.*$/m,
        `NUXT_POCKETBASE_ADMIN_PASSWORD=${pw}`,
      );
    } else {
      content = `${content.trimEnd()}\nNUXT_POCKETBASE_ADMIN_PASSWORD=${pw}\n`;
    }
    generatedPassword = true;
  }

  if (created || generatedPassword) {
    writeFileSync(envFile, content, "utf-8");
    if (created) console.log("[init] Created .env with generated admin password.");
    else if (generatedPassword) console.log("[init] Generated strong NUXT_POCKETBASE_ADMIN_PASSWORD in .env.");
  }

  return parseEnv(content);
}

export function syncPocketBaseSuperuser(env) {
  const email = env.NUXT_POCKETBASE_ADMIN_EMAIL;
  const password = env.NUXT_POCKETBASE_ADMIN_PASSWORD;
  if (!email || !password) return false;

  const hasPb = spawnSync("which", ["pocketbase"], { stdio: "ignore" }).status === 0;
  if (!hasPb) return false;

  const res = spawnSync(
    "pocketbase",
    ["superuser", "upsert", email, password, "--dir=./.pb_data", "--migrationsDir=./pb_migrations"],
    { cwd: root, stdio: "pipe", encoding: "utf-8" },
  );
  if (res.status === 0) {
    console.log(`[pb] Superuser synced (${email} — password in .env)`);
    return true;
  }
  console.warn("[pb] Could not upsert superuser:", (res.stderr || res.stdout || "").trim());
  return false;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const env = ensureEnv();
  if (process.argv.includes("--sync-pb")) {
    syncPocketBaseSuperuser(env);
  }
}
