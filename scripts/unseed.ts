import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const SEED_EMAIL_DOMAIN = "@seed.buildemics.test";
const LOCAL_HOSTNAMES = new Set([
  "localhost",
  "127.0.0.1",
  "::1",
  "host.docker.internal",
]);

function parseEnvFile(filePath: string): Record<string, string> {
  if (!fs.existsSync(filePath)) return {};
  const raw = fs.readFileSync(filePath, "utf8");
  const out: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function loadSeedEnv(): { supabaseUrl: string; serviceRoleKey: string } {
  const envBase = parseEnvFile(path.resolve(process.cwd(), ".env"));
  const envLocal = parseEnvFile(path.resolve(process.cwd(), ".env.local"));
  const merged = { ...envBase, ...envLocal };

  const supabaseUrl =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    merged.SUPABASE_URL ||
    merged.NEXT_PUBLIC_SUPABASE_URL;

  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    merged.SUPABASE_SERVICE_ROLE_KEY ||
    merged.SUPABASE_SECRET_KEY;

  if (!supabaseUrl) {
    throw new Error("Missing SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL).");
  }
  if (!serviceRoleKey) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY)."
    );
  }

  return { supabaseUrl, serviceRoleKey };
}

function assertUnseedGuard(supabaseUrl: string): void {
  const hasConfirm = process.argv.includes("--confirm");
  let parsed: URL;
  try {
    parsed = new URL(supabaseUrl);
  } catch {
    throw new Error("Invalid SUPABASE_URL.");
  }

  const isLocal = LOCAL_HOSTNAMES.has(parsed.hostname.toLowerCase());
  if (!isLocal) {
    if (process.env.ALLOW_PRODUCTION_SEED !== "true" || !hasConfirm) {
      throw new Error(
        "Production/remote guard: both ALLOW_PRODUCTION_SEED=true and --confirm are required to unseed a non-local Supabase project."
      );
    }
  } else if (!hasConfirm) {
    throw new Error("Pass --confirm to execute the unseed script.");
  }
}

async function main() {
  const { supabaseUrl, serviceRoleKey } = loadSeedEnv();
  console.log(`Target Supabase URL: ${supabaseUrl}`);
  assertUnseedGuard(supabaseUrl);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const seedUsers: Array<{ id: string; email: string }> = [];
  let page = 1;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 1000,
    });
    if (error) throw new Error(`Failed to list users: ${error.message}`);
    for (const user of data.users) {
      if (user.email && user.email.toLowerCase().endsWith(SEED_EMAIL_DOMAIN)) {
        seedUsers.push({ id: user.id, email: user.email });
      }
    }
    if (data.users.length < 1000) break;
    page += 1;
  }

  let deletedCount = 0;
  const failures: string[] = [];

  for (const user of seedUsers) {
    const { error } = await supabase.auth.admin.deleteUser(user.id);
    if (error) {
      failures.push(`${user.email}: ${error.message}`);
    } else {
      deletedCount += 1;
    }
  }

  console.log("Unseed Report");
  console.log(`- Seed users matched: ${seedUsers.length}`);
  console.log(`- Seed users (and cascaded profiles) deleted: ${deletedCount}`);
  console.log(`- Failures: ${failures.length}`);
  if (failures.length > 0) {
    for (const f of failures) console.error(`  * ${f}`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("Unseed aborted:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});

