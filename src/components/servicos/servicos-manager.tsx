"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import {
  atualizarServico,
  criarServico,
  removerServico,
  type ServicoFormState,
} from "@/app/painel/servicos/actions";
import {
  CATEGORIAS_SERVICO,
  formatarPreco,
} from "@/lib/servicos-format";
import type { CategoriaServico, Servico } from "@/lib/types";

const initial: ServicoFormState = { error: null, ok: false };

type ServicosManagerProps = {
  servicos: Servico[];
};

export function ServicosManager({ servicos }: ServicosManagerProps) {
  const [categoria, setCategoria] = useState<CategoriaServico>("cortes");
  const [busca, setBusca] = useState("");
  const itens = servicos.filter((s) => {
    if (s.categoria !== categoria) return false;
    const q = busca.trim().toLowerCase();
    if (!q) return true;
    return s.nome.toLowerCase().includes(q);
  });
  const totalCategoria = servicos.filter((s) => s.categoria === categoria)
    .length;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {CATEGORIAS_SERVICO.map((cat) => {
          const ativo = cat.id === categoria;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategoria(cat.id);
                setBusca("");
              }}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                ativo
                  ? "text-[var(--on-accent)]"
                  : "border border-[var(--line)] text-[var(--ink)] hover:text-[var(--ink)]"
              }`}
              style={ativo ? { background: "var(--accent)" } : undefined}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        <div className="mb-3">
          <label htmlFor="busca-servico" className="sr-only">
            Pesquisar por nome
          </label>
          <input
            id="busca-servico"
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Pesquisar por nome…"
            className="input-field w-full"
          />
        </div>
        <ListaEditavel
          itens={itens}
          comImagem={categoria === "produtos"}
          totalCategoria={totalCategoria}
          buscando={Boolean(busca.trim())}
          maxAltura={categoria === "produtos" ? "max-h-[16rem]" : "max-h-[22rem]"}
        />
        <FormNovoItem
          key={categoria}
          categoria={categoria}
          comImagem={categoria === "produtos"}
        />
      </div>
    </div>
  );
}

function ListaEditavel({
  itens,
  comImagem,
  totalCategoria,
  buscando,
  maxAltura,
}: {
  itens: Servico[];
  comImagem: boolean;
  totalCategoria: number;
  buscando: boolean;
  maxAltura: string;
}) {
  if (itens.length === 0) {
    return (
      <p className="mb-6 text-sm text-[var(--muted)]">
        {buscando && totalCategoria > 0
          ? "Nenhum item encontrado com esse nome."
          : "Nenhum item ainda. Adicione o primeiro abaixo."}
      </p>
    );
  }

  return (
    <div
      className={`mb-8 overflow-y-auto overscroll-contain border-y border-[var(--line)] pr-1 scrollbar-tema ${maxAltura}`}
    >
      <ul className="divide-y divide-[var(--line)]">
        {itens.map((item) => (
          <ItemEditavel key={item.id} item={item} comImagem={comImagem} />
        ))}
      </ul>
    </div>
  );
}

function ItemEditavel({
  item,
  comImagem,
}: {
  item: Servico;
  comImagem: boolean;
}) {
  const [editando, setEditando] = useState(false);
  const [state, formAction, pending] = useActionState(atualizarServico, initial);
  const [removendo, startRemove] = useTransition();
  const [erroRemover, setErroRemover] = useState<string | null>(null);

  useEffect(() => {
    if (state.ok) setEditando(false);
  }, [state.ok]);

  if (editando) {
    return (
      <li className="py-4">
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="id" value={item.id} />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label className="label" htmlFor={`nome-${item.id}`}>
                Nome
              </label>
              <input
                id={`nome-${item.id}`}
                name="nome"
                className="input-field"
                defaultValue={item.nome}
                required
              />
            </div>
            <div className="w-full sm:w-36">
              <label className="label" htmlFor={`preco-${item.id}`}>
                Preço
              </label>
              <input
                id={`preco-${item.id}`}
                name="preco"
                className="input-field"
                defaultValue={String(item.preco).replace(".", ",")}
                inputMode="decimal"
                required
              />
            </div>
          </div>
          {comImagem ? (
            <>
              <div>
                <label className="label" htmlFor={`descricao-${item.id}`}>
                  Descrição{" "}
                  <span className="font-normal text-[var(--muted)]">
                    (opcional)
                  </span>
                </label>
                <textarea
                  id={`descricao-${item.id}`}
                  name="descricao"
                  className="input-field min-h-[4.5rem] resize-y"
                  defaultValue={item.descricao ?? ""}
                  maxLength={400}
                  placeholder="Ex.: Fixação forte, efeito matte"
                />
              </div>
              <CampoImagem
                id={`imagem-${item.id}`}
                atualUrl={item.imagem_url}
              />
            </>
          ) : null}
          <div className="flex gap-2">
            <button type="submit" className="btn-primary" disabled={pending}>
              {pending ? "…" : "Salvar"}
            </button>
            <button
              type="button"
              className="rounded-full border border-[var(--line)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]"
              onClick={() => setEditando(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
        {state.error ? (
          <p className="mt-2 text-sm text-[var(--danger)]">{state.error}</p>
        ) : null}
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3.5">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {comImagem ? (
          item.imagem_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.imagem_url}
              alt=""
              className="size-11 shrink-0 rounded-lg object-cover ring-1 ring-[var(--line)] sm:size-12"
            />
          ) : (
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[var(--line)] text-xs text-[var(--muted)] sm:size-12">
              —
            </div>
          )
        ) : null}
        <div className="min-w-0">
          <p className="truncate text-[15px] text-[var(--ink)]">{item.nome}</p>
          {item.descricao ? (
            <p className="mt-0.5 line-clamp-2 text-xs text-[var(--ink-soft)]">
              {item.descricao}
            </p>
          ) : null}
          <p className="mt-0.5 text-sm text-[color-mix(in_srgb,var(--accent)_35%,var(--ink)_65%)]">
            {formatarPreco(item.preco)}
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setEditando(true)}
          className="rounded-full border border-[var(--line)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-soft)] transition hover:text-[var(--ink)]"
        >
          Editar
        </button>
        <button
          type="button"
          disabled={removendo}
          onClick={() => {
            setErroRemover(null);
            if (!confirm(`Remover “${item.nome}”?`)) return;
            startRemove(async () => {
              const res = await removerServico(item.id);
              if (res.error) setErroRemover(res.error);
            });
          }}
          className="rounded-full border border-[var(--line)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--danger)] transition hover:border-[var(--danger)]"
        >
          {removendo ? "…" : "Remover"}
        </button>
      </div>
      {erroRemover ? (
        <p className="w-full text-sm text-[var(--danger)]">{erroRemover}</p>
      ) : null}
    </li>
  );
}

function FormNovoItem({
  categoria,
  comImagem,
}: {
  categoria: CategoriaServico;
  comImagem: boolean;
}) {
  const [state, formAction, pending] = useActionState(criarServico, initial);
  /** Remonta o campo de imagem a cada sucesso (state.ok pode ficar true). */
  const [imagemKey, setImagemKey] = useState(0);
  const sucessos = useRef(0);

  useEffect(() => {
    if (!state.ok) return;
    sucessos.current += 1;
    setImagemKey(sucessos.current);
  }, [state]);

  return (
    <form
      action={formAction}
      className="rounded-xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--paper-elevated)_70%,transparent)] p-4 sm:p-5"
    >
      <input type="hidden" name="categoria" value={categoria} />
      <p className="text-sm font-semibold text-[var(--ink)]">Novo item</p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <label className="label" htmlFor="novo-nome">
            Nome
          </label>
          <input
            id="novo-nome"
            name="nome"
            className="input-field"
            placeholder={
              categoria === "cortes" ? "Ex.: Corte de cabelo" : "Ex.: Pomada"
            }
            required
          />
        </div>
        <div className="w-full sm:w-36">
          <label className="label" htmlFor="novo-preco">
            Preço
          </label>
          <input
            id="novo-preco"
            name="preco"
            className="input-field"
            placeholder="25"
            inputMode="decimal"
            required
          />
        </div>
      </div>
      {comImagem ? (
        <>
          <div className="mt-3">
            <label className="label" htmlFor="novo-descricao">
              Descrição{" "}
              <span className="font-normal text-[var(--muted)]">
                (opcional)
              </span>
            </label>
            <textarea
              key={`desc-${imagemKey}`}
              id="novo-descricao"
              name="descricao"
              className="input-field min-h-[4.5rem] resize-y"
              maxLength={400}
              placeholder="Ex.: Fixação forte, efeito matte"
            />
          </div>
          <CampoImagem
            key={imagemKey}
            id="novo-imagem"
            className="mt-3"
          />
        </>
      ) : null}
      <button type="submit" className="btn-primary mt-4" disabled={pending}>
        {pending ? "Adicionando…" : "Adicionar"}
      </button>
      {state.error ? (
        <p className="mt-2 text-sm text-[var(--danger)]">{state.error}</p>
      ) : null}
      {state.ok ? (
        <p className="mt-2 text-sm font-medium text-emerald-600">
          Item adicionado.
        </p>
      ) : null}
    </form>
  );
}

function CampoImagem({
  id,
  atualUrl,
  className = "",
}: {
  id: string;
  atualUrl?: string | null;
  className?: string;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [remover, setRemover] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // React 19 limpa o file input após a action, mas o preview no state fica —
  // escuta reset e limpa a prévia.
  useEffect(() => {
    const input = inputRef.current;
    const form = input?.form;
    if (!form) return;

    const limparPreview = () => {
      setRemover(false);
      setPreview((atual) => {
        if (atual) URL.revokeObjectURL(atual);
        return null;
      });
      if (input) input.value = "";
    };

    form.addEventListener("reset", limparPreview);
    return () => form.removeEventListener("reset", limparPreview);
  }, []);

  const mostrar = !remover ? preview || atualUrl : null;

  return (
    <div className={className}>
      <label className="label" htmlFor={id}>
        Imagem{" "}
        <span className="font-normal text-[var(--muted)]">(opcional)</span>
      </label>
      {mostrar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={mostrar}
          alt=""
          className="mb-2 size-32 rounded-xl object-cover ring-1 ring-[var(--line)] sm:size-36"
        />
      ) : null}
      <input
        ref={inputRef}
        id={id}
        name="imagem"
        type="file"
        accept="image/*"
        className="input-field text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[var(--accent)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:uppercase file:tracking-wider file:text-[var(--on-accent)]"
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null;
          setRemover(false);
          setPreview((atual) => {
            if (atual) URL.revokeObjectURL(atual);
            return file ? URL.createObjectURL(file) : null;
          });
        }}
      />
      {atualUrl && !preview ? (
        <label className="mt-2 flex items-center gap-2 text-sm text-[var(--ink-soft)]">
          <input
            type="checkbox"
            name="remover_imagem"
            value="1"
            checked={remover}
            onChange={(e) => setRemover(e.target.checked)}
          />
          Remover imagem atual
        </label>
      ) : null}
    </div>
  );
}
