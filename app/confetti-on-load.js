"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";

// Carregado só no cliente e em um chunk separado, para não pesar no bundle
// inicial da página.
const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

const DURATION_MS = 6000;
const FRAME_RATE = 30;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const FIXED_STYLE = {
  position: "fixed",
  top: 0,
  left: 0,
  zIndex: 10,
  pointerEvents: "none",
};

function subscribeToViewport(onChange) {
  window.addEventListener("resize", onChange);

  return () => window.removeEventListener("resize", onChange);
}

const getViewportWidth = () => window.innerWidth;

// No servidor (e durante a hidratação) não há viewport: 0 desativa o efeito
// e mantém o HTML do servidor igual ao do cliente.
const getServerViewportWidth = () => 0;

function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getNumberOfPieces(viewportWidth) {
  if (viewportWidth < 768) {
    return 120;
  }

  return viewportWidth < 1280 ? 200 : 300;
}

export default function ConfettiOnLoad() {
  const viewportWidth = useSyncExternalStore(
    subscribeToViewport,
    getViewportWidth,
    getServerViewportWidth,
  );
  const [isFinished, setIsFinished] = useState(false);

  const isActive = viewportWidth > 0 && !isFinished && !prefersReducedMotion();

  useEffect(() => {
    if (!isActive) {
      return;
    }

    const timer = setTimeout(() => setIsFinished(true), DURATION_MS);

    return () => clearTimeout(timer);
  }, [isActive]);

  if (!isActive) {
    return null;
  }

  return (
    <Confetti
      aria-hidden="true"
      numberOfPieces={getNumberOfPieces(viewportWidth)}
      frameRate={FRAME_RATE}
      recycle={false}
      style={FIXED_STYLE}
    />
  );
}
