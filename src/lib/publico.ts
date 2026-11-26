import { createAdminClient } from "@/lib/supabase/admin";
import type { Barbearia, Usuario } from "@/lib/types";

export type MembroPublico = Pick<
  Usuario,
  | "id"
  | "nome"
  | "slug"
  | "idade"
  | "resumo"
  | "foto_url"
  | "telefone"
  | "barbearia_id"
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
  | "endereco_rua"
  | "endereco_numero"
  | "endereco_bairro"
  | "endereco_cidade"
  | "email"
  | "instagram"
  | "facebook"
  | "tiktok"
  | "youtube"
  | "tema_marca"
  | "tema_cores"
  | "fundo_painel"
  | "logo_moldura"
>;

function apareceNaPaginaPublica(u: {
  papel: string;
  aparece_na_equipe: boolean;
  pausado?: boolean;
}) {
  if (u.pausado) return false;
  return u.papel === "funcionario" || u.aparece_na_equipe;
}

export async function getBarbeariaPublicaPorSlug(
  slug: string,
): Promise<{ barbearia: BarbeariaPublica; membros: MembroPublico[] } | null> {
  const admin = createAdminClient();
  const { data: barbearia } = await admin
    .from("barbearias")
    .select(
      "id, nome, slug, logo_url, foto_url, sobre, whatsapp, endereco_rua, endereco_numero, endereco_bairro, endereco_cidade, email, instagram, facebook, tiktok, youtube, tema_marca, tema_cores, fundo_painel, logo_moldura",
    )
    .eq("slug", slug)
    .maybeSingle();

  if (!barbearia) return null;

  const { data: usuarios } = await admin
    .from("usuarios")
    .select(
      "id, nome, slug, idade, resumo, foto_url, barbearia_id, papel, aparece_na_equipe, pausado",
    )
    .eq("barbearia_id", barbearia.id)
    .order("nome", { ascending: true });

  const membros = ((usuarios ?? []) as Array<
    Omit<MembroPublico, "telefone"> & {
      papel: string;
      aparece_na_equipe: boolean;
      pausado: boolean;
    }
  >)
    .filter(apareceNaPaginaPublica)
    .map(
      ({
        id,
        nome,
        slug: membroSlug,
        idade,
        resumo,
        foto_url,
        barbearia_id,
      }) => ({
        id,
        nome,
        slug: membroSlug,
        idade,
        resumo,
        foto_url,
        telefone: null,
        barbearia_id,
      }),
    );

  return { barbearia: barbearia as BarbeariaPublica, membros };
}

export async function getMembroPublicoPorSlugs(
  barbeariaSlug: string,
  membroSlug: string,
): Promise<{
  membro: MembroPublico;
  barbearia: BarbeariaPublica;
} | null> {
  const admin = createAdminClient();
  const { data: barbearia } = await admin
    .from("barbearias")
    .select(
      "id, nome, slug, logo_url, foto_url, sobre, whatsapp, endereco_rua, endereco_numero, endereco_bairro, endereco_cidade, email, instagram, facebook, tiktok, youtube, tema_marca, tema_cores, fundo_painel, logo_moldura",
    )
    .eq("slug", barbeariaSlug)
    .maybeSingle();

  if (!barbearia) return null;

  const { data: usuario } = await admin
    .from("usuarios")
    .select(
      "id, nome, slug, idade, resumo, foto_url, barbearia_id, papel, aparece_na_equipe, pausado",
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
      telefone: null,
      barbearia_id: usuario.barbearia_id,
    },
    barbearia: barbearia as BarbeariaPublica,
  };
}
