"use server";

import type { FormState } from "@/app/painel/actions";
import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import {
  TEMA_PLATAFORMA_COOKIE,
  fundoPlataformaValido,
  parseTemaPlataforma,
  type TemaPlataforma,
} from "@/lib/tema-plataforma";
import { isTemaMarcaId, parseTemaCores } from "@/lib/temas-marca";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

async function gravar(atualizar: (atual: TemaPlataforma) => TemaPlataforma) {
  const jar = await cookies();
  const atual = parseTemaPlataforma(jar.get(TEMA_PLATAFORMA_COOKIE)?.value);
  jar.set(TEMA_PLATAFORMA_COOKIE, JSON.stringify(atualizar(atual)), {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
  revalidatePath("/painel", "layout");
}

async function exigirSuperAdmin() {
  const usuario = await getUsuarioAtual();
  return usuario?.papel === "super_admin";
}

export async function atualizarTemaPlataforma(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!(await exigirSuperAdmin())) return { error: "Sem permissão.", ok: false };

  const marca = String(formData.get("tema_marca") ?? "").trim();
  if (!isTemaMarcaId(marca)) return { error: "Tema inválido.", ok: false };

  let cores = null;
  if (marca === "personalizado") {
    try {
      cores = parseTemaCores(
        JSON.parse(String(formData.get("tema_cores") ?? "")),
      );
    } catch {
      return { error: "Cores inválidas.", ok: false };
    }
    if (!cores) {
      return { error: "Escolha cores válidas para personalizar.", ok: false };
    }
  }

  await gravar((atual) => ({ ...atual, tema_marca: marca, tema_cores: cores }));
  return { error: null, ok: true };
}

export async function atualizarFundoPlataforma(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!(await exigirSuperAdmin())) return { error: "Sem permissão.", ok: false };

  const fundo = String(formData.get("fundo_painel") ?? "").trim();
  if (!fundoPlataformaValido(fundo)) {
    return { error: "Escolha uma imagem de fundo.", ok: false };
  }

  await gravar((atual) => ({ ...atual, fundo }));
  return { error: null, ok: true };
}
