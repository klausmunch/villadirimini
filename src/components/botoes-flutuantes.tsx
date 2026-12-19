import { CalendarCheck } from "lucide-react";
import { useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { HOTEL, MOTOR_RESERVAS } from "@/lib/hotel";

/** Logo do WhatsApp (marca), em SVG para não depender de arquivo. */
function IconeWhatsapp({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.64-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41" />
    </svg>
  );
}

/**
 * Some quando a área dos botões encosta em algo marcado com data-sem-flutuante
 * (fotos dos quartos e suas setas, mapa, bloco de contato), para nunca cobrir esse conteúdo.
 */
function useSaiDaFrente() {
  const ref = useRef<HTMLDivElement>(null);
  const [escondido, setEscondido] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let quadro = 0;
    const confere = () => {
      quadro = 0;
      if (getComputedStyle(el).display === "none") return;
      const b = el.getBoundingClientRect();
      const folga = 8;
      const cobre = Array.from(document.querySelectorAll("[data-sem-flutuante]")).some((alvo) => {
        const r = alvo.getBoundingClientRect();
        return (
          r.width > 0 &&
          r.left < b.right + folga &&
          r.right > b.left - folga &&
          r.top < b.bottom + folga &&
          r.bottom > b.top - folga
        );
      });
      setEscondido(cobre);
    };
    const agenda = () => {
      if (!quadro) quadro = requestAnimationFrame(confere);
    };
    confere();
    addEventListener("scroll", agenda, { passive: true });
    addEventListener("resize", agenda);
    const observador = new MutationObserver(agenda);
    observador.observe(document.body, { childList: true, subtree: true });
    return () => {
      removeEventListener("scroll", agenda);
      removeEventListener("resize", agenda);
      observador.disconnect();
      if (quadro) cancelAnimationFrame(quadro);
    };
  }, []);
  return { ref, escondido };
}

/**
 * Botões fixos no canto direito, só no celular: WhatsApp do hotel e reservar
 * (motor do H System). No computador o topo já tem o botão "Reservar".
 */
export function BotoesFlutuantes() {
  // No painel e no login não fazem sentido (e cobririam os botões do painel).
  // Componente separado: ao voltar para o site, ele monta de novo e reativa o "sair da frente".
  const { pathname } = useLocation();
  if (/^\/(admin|auth)/.test(pathname)) return null;
  return <Botoes />;
}

function Botoes() {
  const { ref, escondido } = useSaiDaFrente();
  return (
    <div
      ref={ref}
      inert={escondido}
      aria-hidden={escondido || undefined}
      className={`fixed bottom-5 right-4 z-[80] flex flex-col items-end gap-3 pb-[env(safe-area-inset-bottom)] transition-[opacity,translate] duration-200 md:hidden ${
        escondido ? "pointer-events-none translate-y-3 opacity-0" : "opacity-100"
      }`}
    >
      <a
        href={HOTEL.whatsapp}
        target="_blank"
        rel="noreferrer"
        aria-label="Falar com o hotel no WhatsApp"
        className="cantos-redondos flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition active:scale-95"
      >
        <IconeWhatsapp className="h-7 w-7" />
      </a>
      <a
        href={MOTOR_RESERVAS}
        target="_blank"
        rel="noreferrer"
        className="cantos-redondos flex h-14 items-center gap-2 rounded-full bg-surf px-5 text-sm font-semibold text-paper shadow-lg shadow-black/20 transition active:scale-95"
      >
        <CalendarCheck className="h-5 w-5" aria-hidden="true" />
        Reservar
      </a>
    </div>
  );
}
