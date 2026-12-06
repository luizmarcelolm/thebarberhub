"use client";

import { useState } from "react";

type CampoDataProps = {
  id: string;
  /** Valor em ISO (yyyy-mm-dd) ou vazio. */
  value?: string;
  /** Valor inicial (modo não controlado, para formulários). */
  defaultValue?: string;
  /** Chamado com a data em ISO, ou "" enquanto incompleta/inválida. */
  onChange?: (iso: string) => void;
  /** Nome do campo enviado no formulário (valor em ISO). */
  name?: string;
  required?: boolean;
  className?: string;
};

function isoParaBr(iso: string | undefined) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function mascarar(digitos: string) {
  const d = digitos.slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

function brParaIso(br: string) {
  const m = br.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return "";
  const [, dd, mm, yyyy] = m;
  const d = Number(dd);
  const mo = Number(mm);
  const y = Number(yyyy);
  const dt = new Date(y, mo - 1, d);
  if (
    y < 1900 ||
    dt.getFullYear() !== y ||
    dt.getMonth() !== mo - 1 ||
    dt.getDate() !== d
  ) {
    return "";
  }
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Data digitada (dd/mm/aaaa) com máscara automática e teclado numérico.
 * Diferente de type="date", não abre o seletor do celular: basta digitar.
 */
export function CampoData({
  id,
  value,
  defaultValue,
  onChange,
  name,
  required,
  className = "input-field",
}: CampoDataProps) {
  const controlado = value !== undefined;
  const [texto, setTexto] = useState(isoParaBr(controlado ? value : defaultValue));
  const [ultimoValue, setUltimoValue] = useState(value);

  // Limpar de fora (ex.: "Limpar data") ou trocar o valor controlado.
  if (controlado && value !== ultimoValue) {
    setUltimoValue(value);
    if (brParaIso(texto) !== value) setTexto(isoParaBr(value));
  }

  const iso = brParaIso(texto);

  return (
    <>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="dd/mm/aaaa"
        maxLength={10}
        required={required}
        value={texto}
        className={className}
        onChange={(e) => {
          const novo = mascarar(e.target.value.replace(/\D/g, ""));
          setTexto(novo);
          const proximo = brParaIso(novo);
          e.target.setCustomValidity(
            novo && !proximo ? "Informe uma data válida (dd/mm/aaaa)" : "",
          );
          onChange?.(proximo);
        }}
      />
      {name ? <input type="hidden" name={name} value={iso} /> : null}
    </>
  );
}
