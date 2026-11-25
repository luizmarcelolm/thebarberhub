"use client";

import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";

type ImageCropFieldProps = {
  label: string;
  optional?: boolean;
  value: File | null;
  onChange: (file: File | null) => void;
};

async function cropToFile(
  imageSrc: string,
  area: Area,
  fileName: string,
): Promise<File> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", reject);
    img.src = imageSrc;
  });

  const canvas = document.createElement("canvas");
  const size = 256;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponível");

  ctx.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    size,
    size,
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Falha ao gerar imagem"))),
      "image/jpeg",
      0.85,
    );
  });

  return new File([blob], fileName, { type: "image/jpeg" });
}

export function ImageCropField({
  label,
  optional,
  value,
  onChange,
}: ImageCropFieldProps) {
  const [src, setSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const onCropComplete = useCallback((_a: Area, pixels: Area) => {
    setArea(pixels);
  }, []);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = URL.createObjectURL(file);
    setSrc(url);
    setZoom(1);
    setCrop({ x: 0, y: 0 });
  }

  async function confirmar() {
    if (!src || !area) return;
    const file = await cropToFile(src, area, "foto.jpg");
    onChange(file);
    setPreview(URL.createObjectURL(file));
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
          className="mt-2 size-16 rounded-md object-cover ring-1 ring-[var(--line)]"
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
          <div className="surface w-full max-w-sm p-4">
            <p className="font-display text-base font-semibold">Ajustar foto</p>
            <p className="muted mt-1 text-xs">
              Arraste e use o zoom para encaixar no quadrado.
            </p>
            <div className="relative mx-auto mt-3 h-52 w-52 overflow-hidden rounded-lg bg-[var(--ink)]">
              <Cropper
                image={src}
                crop={crop}
                zoom={zoom}
                minZoom={0.5}
                maxZoom={3}
                aspect={1}
                objectFit="contain"
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>
            <label className="mt-3 block text-xs font-medium">
              Zoom
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="mt-1.5 w-full"
              />
            </label>
            <div className="mt-3 flex justify-end gap-2">
              <button type="button" className="btn-ghost text-sm" onClick={cancelar}>
                Cancelar
              </button>
              <button type="button" className="btn-primary text-sm" onClick={confirmar}>
                Usar foto
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
