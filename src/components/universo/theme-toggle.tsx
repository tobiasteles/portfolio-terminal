"use client";

import { useEffect, useState } from "react";

/** Alterna claro/escuro: grava data-theme no <html> e "tema" no localStorage (o script do layout lê na próxima visita). */
export function ThemeToggle() {
  const [tema, setTema] = useState<"light" | "dark">("light");

  useEffect(() => {
    setTema(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  const alternar = () => {
    const novo = tema === "dark" ? "light" : "dark";
    setTema(novo);
    document.documentElement.setAttribute("data-theme", novo);
    try {
      localStorage.setItem("tema", novo);
    } catch {
      /* armazenamento bloqueado: segue sem persistir */
    }
  };

  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={tema === "dark"}
      aria-label={tema === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
      className="ml-1 grid h-8 w-8 place-items-center border border-bh-line text-bh-flare transition hover:border-bh-amber"
    >
      {tema === "dark" ? (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
        </svg>
      )}
    </button>
  );
}
