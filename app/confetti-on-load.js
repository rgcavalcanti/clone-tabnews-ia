"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Carregado só no cliente e em um chunk separado, para não pesar no bundle
// inicial da página.
const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

const DURATION_MS = 6000;
const FRAME_RATE = 30;
const FIXED_STYLE = {
  position: "fixed",
  top: 0,
  left: 0,
  zIndex: 10,
  pointerEvents: "none",
};

function getNumberOfPieces(viewportWidth) {
  if (viewportWidth < 768) {
    return 120;
  }

  return viewportWidth < 1280 ? 200 : 300;
}

export default function ConfettiOnLoad() {
  // 0 significa "inativo": evita renderizar o canvas antes da hidratação
  // e mantém o HTML do servidor igual ao do cliente.
  const [pieces, setPieces] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    if (prefersReducedMotion.matches) {
      return;
    }

    setPieces(getNumberOfPieces(window.innerWidth));

    const timer = setTimeout(() => setPieces(0), DURATION_MS);

    return () => clearTimeout(timer);
  }, []);

  if (pieces === 0) {
    return null;
  }

  return (
    <Confetti
      aria-hidden="true"
      numberOfPieces={pieces}
      frameRate={FRAME_RATE}
      recycle={false}
      style={FIXED_STYLE}
    />
  );
}
