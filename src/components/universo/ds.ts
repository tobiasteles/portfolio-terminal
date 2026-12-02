/**
 * Design system "Editorial Técnico & Laboratório": as cores (bh-*, que apontam para os tokens
 * de globals.css) e as fontes ficam no tailwind.config.ts; aqui ficam as receitas de componente.
 * Sem sombras nem brilhos: hierarquia só por bordas secas de 1px e cantos retos.
 */
export const ds = {
  /** Superfície: papel/bancada com borda de 1px. */
  glass: "border border-bh-line bg-bh-surface",

  /** Rótulo pequeno em fonte de código, estilo comentário: // assim */
  eyebrow: "font-code text-[11px] uppercase tracking-[0.18em] text-bh-mute",

  /** Badge de tecnologia (não clicável). */
  tag: "border border-bh-line px-2.5 py-0.5 font-code text-xs text-bh-mute",

  /** Filtro/chip clicável, estilo [COLCHETE]. */
  chip:
    "shrink-0 border border-bh-line bg-transparent px-3.5 py-1.5 font-code text-xs text-bh-flare " +
    "transition hover:border-bh-amber aria-pressed:border-bh-amber aria-pressed:bg-bh-amber aria-pressed:text-bh-void",

  /** Botão principal: preenchido em verde-oliva, hover terracota. */
  btnPrimary:
    "inline-flex items-center gap-2 border border-bh-amber bg-bh-amber px-4 py-2 font-code text-sm " +
    "text-bh-void no-underline transition hover:border-bh-ember hover:bg-bh-ember",

  /** Botão secundário: contorno. */
  btnGhost:
    "inline-flex items-center gap-2 border border-bh-flare px-4 py-2 font-code text-sm text-bh-flare no-underline " +
    "transition hover:border-bh-amber hover:bg-bh-amber hover:text-bh-void",

  /** Campo de formulário. */
  field:
    "w-full border border-bh-line bg-bh-surface px-3 py-2 font-code text-sm text-bh-flare placeholder:text-bh-mute/60 " +
    "focus:border-bh-amber focus:outline-none aria-[invalid=true]:border-l-4 aria-[invalid=true]:border-bh-plasma",

  /** Link de texto dentro de painéis. */
  link: "text-bh-amber underline decoration-bh-amber/40 underline-offset-4 hover:decoration-bh-amber",

  /** Painel de conteúdo (Sobre, Tecnologias, Perguntas, Contato, Projeto). */
  panel:
    "pointer-events-auto max-h-[62dvh] overflow-y-auto p-5 sm:p-6 " +
    "sm:absolute sm:right-8 sm:top-1/2 sm:max-h-[78dvh] sm:w-[28rem] sm:-translate-y-1/2",
} as const;
