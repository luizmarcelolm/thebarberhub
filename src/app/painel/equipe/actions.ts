"use server";

import {
  getBarbeariaAtivaId,
  podeGerirBarbearia,
} from "@/lib/auth/barbearia-contexto";
import { getUsuarioAtual } from "@/lib/auth/get-usuario";
import { gerarSlugMembro } from "@/lib/membro-slug";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type EquipeFormState = {
  error: string | null;
  ok: boolean;
};

function revalidateEquipe() {
  revalidatePath("/painel/equipe");
  revalidatePath("/painel/home");
  revalidatePath("/painel/agenda");
  revalidatePath("/b", "layout");
  revalidatePath("/m", "layout");
}

async function getAlvoFuncionario(
  adminId: string,
  barbeariaId: string,
  funcionarioId: string,
) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("usuarios")
    .select("id, papel, barbearia_id, pausado")
    .eq("id", funcionarioId)
    .eq("barbearia_id", barbeariaId)
    .maybeSingle();

  if (!data || data.papel !== "funcionario") return null;
  if (data.id === adminId) return null;
  return data;
}

/** Admin atualiza dados e permissões de um funcionário da barbearia. */
export async function atualizarFuncionarioAdmin(
  _prev: EquipeFormState,
  formData: FormData,
): Promise<EquipeFormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !podeGerirBarbearia(usuario) || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }

  const id = String(formData.get("id") ?? "").trim();
  const nome = String(formData.get("nome") ?? "").trim();
  const telefone = String(formData.get("telefone") ?? "").trim();
  const idadeRaw = String(formData.get("idade") ?? "").trim();
  const resumo = String(formData.get("resumo") ?? "").trim();
  const podeVerTodos = formData.get("pode_ver_todos") === "on";
  const apareceNaEquipe = formData.get("aparece_na_equipe") === "on";
  const idade = idadeRaw ? Number(idadeRaw) : null;

  if (!id) return { error: "Funcionário inválido.", ok: false };
  if (!nome) return { error: "Informe o nome.", ok: false };
  if (idadeRaw && !Number.isFinite(idade)) {
    return { error: "Idade inválida.", ok: false };
  }

  const alvo = await getAlvoFuncionario(usuario.id, barbeariaId, id);
  if (!alvo) return { error: "Funcionário não encontrado.", ok: false };

  const supabase = await createClient();
  const slug = await gerarSlugMembro(supabase, barbeariaId, nome, id);

  const { error } = await supabase
    .from("usuarios")
    .update({
      nome,
      telefone: telefone || null,
      idade: Number.isFinite(idade) ? idade : null,
      resumo: resumo || null,
      slug,
      pode_ver_todos: podeVerTodos,
      // Pausado não aparece na equipe pública
      aparece_na_equipe: alvo.pausado ? false : apareceNaEquipe,
    })
    .eq("id", id)
    .eq("barbearia_id", barbeariaId);

  if (error) {
    return { error: "Não foi possível salvar o funcionário.", ok: false };
  }

  revalidateEquipe();
  return { error: null, ok: true };
}

/** Pausa ou reativa o funcionário. Pausado: some da equipe e não acessa o painel. */
export async function alternarPausaFuncionario(
  funcionarioId: string,
): Promise<EquipeFormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !podeGerirBarbearia(usuario) || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }

  const id = funcionarioId.trim();
  const alvo = await getAlvoFuncionario(usuario.id, barbeariaId, id);
  if (!alvo) return { error: "Funcionário não encontrado.", ok: false };

  const pausado = !alvo.pausado;
  const supabase = await createClient();
  const { error } = await supabase
    .from("usuarios")
    .update({
      pausado,
      // Ao pausar, some da equipe pública
      ...(pausado ? { aparece_na_equipe: false } : {}),
    })
    .eq("id", id)
    .eq("barbearia_id", barbeariaId);

  if (error) {
    return {
      error: pausado
        ? "Não foi possível pausar o funcionário."
        : "Não foi possível reativar o funcionário.",
      ok: false,
    };
  }

  revalidateEquipe();
  return { error: null, ok: true };
}

/** Remove o funcionário (perfil + login). */
export async function excluirFuncionario(
  funcionarioId: string,
): Promise<EquipeFormState> {
  const usuario = await getUsuarioAtual();
  const barbeariaId = usuario ? await getBarbeariaAtivaId(usuario) : null;
  if (!usuario || !podeGerirBarbearia(usuario) || !barbeariaId) {
    return { error: "Sem permissão.", ok: false };
  }

  const id = funcionarioId.trim();
  const alvo = await getAlvoFuncionario(usuario.id, barbeariaId, id);
  if (!alvo) return { error: "Funcionário não encontrado.", ok: false };

  const admin = createAdminClient();
  const { error: delErro } = await admin
    .from("usuarios")
    .delete()
    .eq("id", id)
    .eq("barbearia_id", barbeariaId);

  if (delErro) {
    return { error: "Não foi possível excluir o funcionário.", ok: false };
  }

  await admin.auth.admin.deleteUser(id);

  revalidateEquipe();
  return { error: null, ok: true };
}
