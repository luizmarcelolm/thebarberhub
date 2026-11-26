"use client";

import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";

export type FormatoCrop = "quadrado" | "retangular" | "vertical";

type ImageCropFieldProps = {
  label: string;
  optional?: boolean;
  value: File | null;
  onChange: (file: File | null) => void;
  /** Formato inicial do recorte. */
  formatoPadrao?: FormatoCrop;
  /** Se informado, só esses formatos aparecem (útil p/ travar em vertical). */
  formatosPermitidos?: FormatoCrop[];
};

const FORMATOS: Record<
  FormatoCrop,
  {
    aspect: number;
    width: number;
    height: number;
    label: string;
    frameClass: string;
  }
> = {
  quadrado: {
    aspect: 1,
    width: 1024,
    height: 1024,
    label: "Quadrada",
    frameClass: "aspect-square w-full max-w-[280px]",
  },
  retangular: {
    // Proporção de logo larga (não tão “achatada” quanto 3:1)
    aspect: 2.4,
    width: 1440,
    height: 600,
    label: "Retangular",
    frameClass: "aspect-[12/5] w-full",
  },
  vertical: {
    // Retângulo em pé (retrato)
    aspect: 4 / 5,
    width: 960,
    height: 1200,
    label: "Vertical",
    frameClass: "aspect-[4/5] w-full max-w-[260px]",
  },
};

async function cropToFile(
  imageSrc: string,
  area: Area,
  fileName: string,
  width: number,
  height: number,
): Promise<File> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", reject);
    img.src = imageSrc;
  });

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponível");

  // Fundo transparente via JPEG vira preto — usamos branco neutro
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    width,
    height,
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Falha ao gerar imagem"))),
      "image/jpeg",
      0.92,
    );
  });

  return new File([blob], fileName, { type: "image/jpeg" });
}

export function ImageCropField({
  label,
  optional,
  value,
  onChange,
  formatoPadrao = "quadrado",
  formatosPermitidos,
}: ImageCropFieldProps) {
  const formatos =
    formatosPermitidos && formatosPermitidos.length > 0
      ? formatosPermitidos
      : (Object.keys(FORMATOS) as FormatoCrop[]);
  const formatoInicial = formatos.includes(formatoPadrao)
    ? formatoPadrao
    : formatos[0];

  const [src, setSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [formato, setFormato] = useState<FormatoCrop>(formatoInicial);
  const [previewFormato, setPreviewFormato] =
    useState<FormatoCrop>(formatoInicial);

  const config = FORMATOS[formato];
  const podeTrocarFormato = formatos.length > 1;

  const onCropComplete = useCallback((_a: Area, pixels: Area) => {
    setArea(pixels);
  }, []);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = URL.createObjectURL(file);
    setSrc(url);
    setFormato(formatoInicial);
    setZoom(1);
    setCrop({ x: 0, y: 0 });
    setArea(null);
  }

  function trocarFormato(proximo: FormatoCrop) {
    setFormato(proximo);
    setZoom(1);
    setCrop({ x: 0, y: 0 });
    setArea(null);
  }

  async function confirmar() {
    if (!src || !area) return;
    const file = await cropToFile(
      src,
      area,
      "foto.jpg",
      config.width,
      config.height,
    );
    onChange(file);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setPreviewFormato(formato);
    URL.revokeObjectURL(src);
    setSrc(null);
  }

  function limpar() {
    onChange(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
  }

  function cancelar() {
    if (src) URL.revokeObjectURL(src);
    setSrc(null);
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label className="label">
          {label}
          {optional ? (
            <span className="muted font-normal"> (opcional)</span>
          ) : null}
        </label>
        {value || preview ? (
          <button type="button" className="btn-ghost text-xs" onClick={limpar}>
            Remover
          </button>
        ) : null}
      </div>

      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt="Pré-visualização"
          className={`mt-2 rounded-xl object-contain ring-1 ring-[var(--line)] bg-white ${
            previewFormato === "retangular"
              ? "h-auto w-full max-w-sm"
              : previewFormato === "vertical"
                ? "aspect-[4/5] h-auto w-full max-w-[180px] object-cover"
                : "size-28"
          }`}
        />
      ) : (
        <label className="mt-2 flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-[var(--line)] bg-white px-3 py-4 text-sm text-[var(--muted)] hover:bg-[color-mix(in_srgb,var(--paper)_80%,white)]">
          Escolher imagem
          <input
            type="file"
            accept="image/*"
            onChange={onFile}
            className="hidden"
          />
        </label>
      )}

      {src ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6">
          <div className="surface w-full max-w-lg p-4">
            <p className="font-display text-base font-semibold">Ajustar imagem</p>
            <p className="muted mt-1 text-xs">
              A área clara é o que será salvo. Encaixe a imagem inteira dentro
              dela.
            </p>

            {podeTrocarFormato ? (
              <div className="mt-3 flex rounded-xl border border-[var(--line)] bg-[var(--paper)] p-1">
                {formatos.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => trocarFormato(key)}
                    className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                      formato === key
                        ? "bg-[var(--accent)] text-[var(--on-accent)]"
                        : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {FORMATOS[key].label}
                  </button>
                ))}
              </div>
            ) : null}

            {/* Frame com a MESMA proporção do crop — a área clara preenche o cinza */}
            <div
              className={`relative mx-auto mt-4 overflow-hidden rounded-xl bg-[#2a2a2a] ${config.frameClass}`}
            >
              <Cropper
                image={src}
                crop={crop}
                zoom={zoom}
                minZoom={0.4}
                maxZoom={4}
                aspect={config.aspect}
                objectFit="contain"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
                style={{
                  containerStyle: {
                    width: "100%",
                    height: "100%",
                    background: "#2a2a2a",
                  },
                  cropAreaStyle: {
                    border: "2px solid #ffffff",
                    color: "rgba(0,0,0,0.45)",
                  },
                }}
              />
            </div>

            <label className="mt-3 block text-xs font-medium">
              Zoom
              <input
                type="range"
                min={0.4}
                max={4}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="mt-1.5 w-full"
              />
            </label>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                className="btn-ghost text-sm"
                onClick={cancelar}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-primary text-sm"
                onClick={confirmar}
                disabled={!area}
              >
                Usar imagem
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
