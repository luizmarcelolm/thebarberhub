import { createAdminClient } from "@/lib/supabase/admin";
import type { Barbearia, Usuario } from "@/lib/types";

export type MembroPublico = Pick<
  Usuario,
  "id" | "nome" | "slug" | "idade" | "resumo" | "foto_url" | "barbearia_id"
>;

export type BarbeariaPublica = Pick<
  Barbearia,
  | "id"
  | "nome"
  | "slug"
  | "logo_url"
  | "foto_url"
  | "sobre"
  | "whatsapp"
  | "tema_marca"
  | "tema_cores"
>;

function apareceNaPaginaPublica(u: {
  papel: string;
  aparece_na_equipe: boolean;
}) {
  return u.papel === "funcionario" || u.aparece_na_equipe;
}

export async function getBarbeariaPublicaPorSlug(
  slug: string,
): Promise<{ barbearia: BarbeariaPublica; membros: MembroPublico[] } | null> {
  const admin = createAdminClient();
  const { data: barbearia } = await admin
    .from("barbearias")
    .select(
      "id, nome, slug, logo_url, foto_url, sobre, whatsapp, tema_marca, tema_cores",
    )
    .eq("slug", slug)
    .maybeSingle();

  if (!barbearia) return null;

  const { data: usuarios } = await admin
    .from("usuarios")
    .select(
      "id, nome, slug, idade, resumo, foto_url, barbearia_id, papel, aparece_na_equipe",
    )
    .eq("barbearia_id", barbearia.id)
    .order("nome", { ascending: true });

  const membros = ((usuarios ?? []) as Array<
    MembroPublico & { papel: string; aparece_na_equipe: boolean }
  >)
    .filter(apareceNaPaginaPublica)
    .map(({ id, nome, slug: membroSlug, idade, resumo, foto_url, barbearia_id }) => ({
      id,
      nome,
      slug: membroSlug,
      idade,
      resumo,
      foto_url,
      barbearia_id,
    }));

  return { barbearia, membros };
}

export async function getMembroPublicoPorSlugs(
  barbeariaSlug: string,
  membroSlug: string,
): Promise<{
  membro: MembroPublico;
  barbearia: Pick<
    BarbeariaPublica,
    "nome" | "slug" | "whatsapp" | "tema_marca" | "tema_cores" | "logo_url"
  >;
} | null> {
  const admin = createAdminClient();
  const { data: barbearia } = await admin
    .from("barbearias")
    .select("id, nome, slug, whatsapp, tema_marca, tema_cores, logo_url")
    .eq("slug", barbeariaSlug)
    .maybeSingle();

  if (!barbearia) return null;

  const { data: usuario } = await admin
    .from("usuarios")
    .select(
      "id, nome, slug, idade, resumo, foto_url, barbearia_id, papel, aparece_na_equipe",
    )
    .eq("barbearia_id", barbearia.id)
    .eq("slug", membroSlug)
    .maybeSingle();

  if (!usuario) return null;
  if (!apareceNaPaginaPublica(usuario)) return null;

  return {
    membro: {
      id: usuario.id,
      nome: usuario.nome,
      slug: usuario.slug,
      idade: usuario.idade,
      resumo: usuario.resumo,
      foto_url: usuario.foto_url,
      barbearia_id: usuario.barbearia_id,
    },
    barbearia: {
      nome: barbearia.nome,
      slug: barbearia.slug,
      whatsapp: barbearia.whatsapp,
      tema_marca: barbearia.tema_marca,
      tema_cores: barbearia.tema_cores,
      logo_url: barbearia.logo_url,
    },
  };
}
