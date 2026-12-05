"use client";

import { TemaMarcaCard } from "@/components/configuracoes/tema-marca-card";
import { TEMAS_MARCA, type TemaMarca } from "@/lib/temas-marca";

type TemaMarcaPickerProps = {
  value: TemaMarca["id"];
  onChange?: (id: TemaMarca["id"]) => void;
  name?: string;
};

/** Grade completa — página Tema. */
export function TemaMarcaPicker({
  value,
  onChange,
  name = "tema_marca",
}: TemaMarcaPickerProps) {
  return (
    <div>
      <input type="hidden" name={name} value={value} />
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {TEMAS_MARCA.map((tema) => (
          <TemaMarcaCard
            key={tema.id}
            tema={tema}
            ativo={tema.id === value}
            onSelect={() => onChange?.(tema.id)}
            grade
          />
        ))}
      </div>
    </div>
  );
}
