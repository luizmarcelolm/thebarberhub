import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

function loadEnv() {
  const raw = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i === -1) continue;
    env[line.slice(0, i)] = line.slice(i + 1).trim();
  }
  return env;
}

function slugify(texto) {
  const base = texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "membro";
}

const env = loadEnv();
const admin = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

const { data: usuarios, error } = await admin
  .from("usuarios")
  .select("id, nome, slug, barbearia_id")
  .not("barbearia_id", "is", null)
  .order("criado_em", { ascending: true });

if (error) {
  console.error("Erro:", error.message);
  console.error("Rode antes o SQL: supabase/migrations/20261125180000_usuarios_slug.sql");
  process.exit(1);
}

const usados = new Map();

for (const u of usuarios) {
  const key = u.barbearia_id;
  if (!usados.has(key)) usados.set(key, new Set());
  const set = usados.get(key);
  const base = slugify(u.nome);
  let slug = base;
  let n = 2;
  while (set.has(slug)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  set.add(slug);

  if (u.slug === slug) {
    console.log("ok", u.nome, "→", slug);
    continue;
  }

  const { error: upErr } = await admin
    .from("usuarios")
    .update({ slug })
    .eq("id", u.id);

  if (upErr) console.error("falha", u.nome, upErr.message);
  else console.log("atualizado", u.nome, "→", slug);
}
