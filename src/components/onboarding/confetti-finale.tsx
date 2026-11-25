"use client";

import confetti from "canvas-confetti";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function ConfettiFinale() {
  const router = useRouter();

  useEffect(() => {
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.65 },
      colors: ["#b8922a", "#0e0e0e", "#f4f2ee", "#8f6f1a"],
    });
    const t = setTimeout(() => {
      router.replace("/painel/equipe");
    }, 2200);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <div className="py-8 text-center">
      <p className="eyebrow">Pronto</p>
      <h2 className="page-title mt-2">Tudo configurado</h2>
      <p className="muted mt-3 text-[15px]">
        Levando você ao painel…
      </p>
    </div>
  );
}
