"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { validarConvitePorToken } from "@/lib/convites";
import { gerarSlugMembro } from "@/lib/membro-slug";
import { slugify } from "@/lib/slug";
import { redirect } from "next/navigation";

export type OnboardingState = {
  error: string | null;
  ok: boolean;
};

type UploadBlob = {
  arrayBuffer: () => Promise<ArrayBuffer>;
  size: number;
  type?: string;
};

function asUploadBlob(value: FormDataEntryValue | null): UploadBlob | null {
  if (!value || typeof value === "string") return null;
  const candidate = value as UploadBlob;
  if (typeof candidate.arrayBuffer !== "function") return null;
  if (typeof candidate.size !== "number" || candidate.size <= 0) return null;
  return candidate;
}

function extensaoArquivo(file: UploadBlob) {
  const tipo = (file.type || "").toLowerCase();
  if (tipo.includes("png")) return "png";
  if (tipo.includes("webp")) return "webp";
  return "jpg";
}

async function uploadPublico(
  path: string,
  file: UploadBlob,
): Promise<string | null> {
  const admin = createAdminClient();
  const buffer = Buffer.from(await file.arrayBuffer());
  const finalPath = path.includes(".")
    ? path
    : `${path}.${extensaoArquivo(file)}`;
  const { error } = await admin.storage
    .from("uploads")
    .upload(finalPath, buffer, {
      contentType: file.type || "image/jpeg",
      upsert: true,
    });
  if (error) return null;
  const { data } = admin.storage.from("uploads").getPublicUrl(finalPath);
  return `${data.publicUrl}?v=${Date.now()}`;
}

export async function concluirOnboardingAdmin(
  token: string,
  _prev: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const validacao = await validarConvitePorToken(token);
  if (validacao.status !== "valido" || validacao.convite.papel !== "admin") {
    return { error: "Convite inválido para admin.", ok: false };
  }

  const nome = String(formData.get("nome") ?? "").trim();
  const telefone = String(formData.get("telefone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const senha = String(formData.get("senha") ?? "");
  const barbeariaNome = String(formData.get("barbearia_nome") ?? "").trim();
  const nomeResponsavel = String(formData.get("nome_responsavel") ?? "").trim();
  const sobre = String(formData.get("sobre") ?? "").trim();
  const whatsapp = String(formData.get("whatsapp") ?? "").trim();
  const tema =
    String(formData.get("tema") ?? "light") === "dark" ? "dark" : "light";
  const logo = asUploadBlob(formData.get("logo"));
  const foto = asUploadBlob(formData.get("foto"));

  if (
    !nome ||
    !email ||
    !senha ||
    !barbeariaNome ||
    !nomeResponsavel ||
    !whatsapp
  ) {
    return { error: "Preencha todos os campos obrigatórios.", ok: false };
  }
  if (senha.length < 6) {
    return { error: "A senha precisa ter pelo menos 6 caracteres.", ok: false };
  }

  const admin = createAdminClient();

  const { data: created, error: authError } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
  });

  if (authError || !created.user) {
    return {
      error: authError?.message?.toLowerCase().includes("already")
        ? "Este e-mail já está em uso. Use outro ou apague o usuário incompleto no Auth."
        : "Não foi possível criar o usuário.",
      ok: false,
    };
  }

  const userId = created.user.id;
  let slug = slugify(barbeariaNome);
  const { data: slugExists } = await admin
    .from("barbearias")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (slugExists) {
    slug = `${slug}-${userId.slice(0, 6)}`;
  }

  const pagoAte = new Date();
  pagoAte.setDate(pagoAte.getDate() + 30);

  const { data: barbearia, error: barbError } = await admin
    .from("barbearias")
    .insert({
      nome: barbeariaNome,
      nome_responsavel: nomeResponsavel,
      slug,
      sobre: sobre || null,
      whatsapp,
      pago_ate: pagoAte.toISOString().slice(0, 10),
      tema_marca: "classico",
    })
    .select("id")
    .single();

  if (barbError || !barbearia) {
    await admin.auth.admin.deleteUser(userId);
    return { error: "Não foi possível criar a barbearia.", ok: false };
  }

  let logoUrl: string | null = null;
  let fotoUrl: string | null = null;

  if (logo) {
    logoUrl = await uploadPublico(
      `barbearias/${barbearia.id}/logo-${Date.now()}`,
      logo,
    );
  }
  if (foto) {
    fotoUrl = await uploadPublico(`barbearias/${barbearia.id}/foto.jpg`, foto);
  }

  if (logoUrl || fotoUrl) {
    await admin
      .from("barbearias")
      .update({ logo_url: logoUrl, foto_url: fotoUrl })
      .eq("id", barbearia.id);
  }

  const slugMembro = await gerarSlugMembro(admin, barbearia.id, nome);
  const { error: userError } = await admin.from("usuarios").insert({
    id: userId,
    barbearia_id: barbearia.id,
    papel: "admin",
    nome,
    slug: slugMembro,
    telefone: telefone || null,
    tema,
    pode_ver_todos: true,
    aparece_na_equipe: false,
  });

  if (userError) {
    await admin.from("barbearias").delete().eq("id", barbearia.id);
    await admin.auth.admin.deleteUser(userId);
    return { error: "Não foi possível salvar o perfil.", ok: false };
  }

  await admin.from("convites").delete().eq("id", validacao.convite.id);

  return entrarAposCadastro(userId, email, senha);
}

export async function concluirOnboardingFuncionario(
  token: string,
  _prev: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const validacao = await validarConvitePorToken(token);
  if (
    validacao.status !== "valido" ||
    validacao.convite.papel !== "funcionario" ||
    !validacao.convite.barbearia_id
  ) {
    return { error: "Convite inválido para funcionario.", ok: false };
  }

  const nome = String(formData.get("nome") ?? "").trim();
  const telefone = String(formData.get("telefone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const senha = String(formData.get("senha") ?? "");
  const idadeRaw = String(formData.get("idade") ?? "").trim();
  const resumo = String(formData.get("resumo") ?? "").trim();
  const tema =
    String(formData.get("tema") ?? "light") === "dark" ? "dark" : "light";
  const foto = asUploadBlob(formData.get("foto"));
  const idade = idadeRaw ? Number(idadeRaw) : null;

  if (!nome || !email || !senha) {
    return { error: "Preencha nome, e-mail e senha.", ok: false };
  }
  if (senha.length < 6) {
    return { error: "A senha precisa ter pelo menos 6 caracteres.", ok: false };
  }

  const admin = createAdminClient();
  const { data: created, error: authError } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
  });

  if (authError || !created.user) {
    return {
      error: authError?.message?.toLowerCase().includes("already")
        ? "Este e-mail já está em uso."
        : "Não foi possível criar o usuário.",
      ok: false,
    };
  }

  const userId = created.user.id;
  let fotoUrl: string | null = null;
  if (foto) {
    fotoUrl = await uploadPublico(`usuarios/${userId}/foto.jpg`, foto);
  }

  const slugMembro = await gerarSlugMembro(
    admin,
    validacao.convite.barbearia_id,
    nome,
  );
  const { error: userError } = await admin.from("usuarios").insert({
    id: userId,
    barbearia_id: validacao.convite.barbearia_id,
    papel: "funcionario",
    nome,
    slug: slugMembro,
    telefone: telefone || null,
    idade: Number.isFinite(idade) ? idade : null,
    resumo: resumo || null,
    foto_url: fotoUrl,
    tema,
    pode_ver_todos: validacao.convite.pode_ver_todos,
    aparece_na_equipe: true,
  });

  if (userError) {
    await admin.auth.admin.deleteUser(userId);
    return { error: "Não foi possível salvar o perfil.", ok: false };
  }

  await admin.from("convites").delete().eq("id", validacao.convite.id);

  return entrarAposCadastro(userId, email, senha);
}

/** Não sobrescreve sessão se outro usuário já estiver logado neste navegador. */
async function entrarAposCadastro(
  userId: string,
  email: string,
  senha: string,
): Promise<OnboardingState> {
  const supabase = await createClient();
  const {
    data: { user: sessaoAtual },
  } = await supabase.auth.getUser();

  if (sessaoAtual && sessaoAtual.id !== userId) {
    redirect("/convite/conta-criada");
  }

  const { error: loginError } = await supabase.auth.signInWithPassword({
    email,
    password: senha,
  });

  if (loginError) {
    return {
      error: "Conta criada, mas o login automático falhou. Entre em /login.",
      ok: false,
    };
  }

  redirect("/onboarding");
}

export async function atualizarTemaMarcaOnboarding(
  temaMarca: string,
) {
  const { isTemaMarcaId } = await import("@/lib/temas-marca");
  if (!isTemaMarcaId(temaMarca)) return; // validação leve

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: perfil } = await supabase
    .from("usuarios")
    .select("barbearia_id, papel")
    .eq("id", user.id)
    .maybeSingle();

  if (!perfil?.barbearia_id || perfil.papel !== "admin") return;

  await supabase
    .from("barbearias")
    .update({ tema_marca: temaMarca })
    .eq("id", perfil.barbearia_id);
}

export async function irParaPainel() {
  redirect("/painel");
}
