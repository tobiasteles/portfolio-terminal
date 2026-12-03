import type { ReactElement } from "react";

/**
 * Marca do site: um "T" cor de papel sobre verde-oliva, com um ponto terracota (a partícula/planeta
 * do diagrama de órbita do tema). Geometria em 100 unidades; as mesmas medidas servem ao SVG do
 * cabeçalho e aos ícones gerados (favicon, ícone do iPhone, imagem do link).
 */
export const MARCA = { fundo: "#3D523A", papel: "#F5F3EE", ponto: "#B85D3B" };

const G = {
  barra: { x: 20, y: 24, w: 60, h: 15 },
  haste: { x: 42.5, y: 39, w: 15, h: 40 },
  ponto: { cx: 76, cy: 74, r: 7.5 },
};

/** Versão SVG para uso na página (cabeçalho, rodapé). Herda o tamanho do className. */
export function Marca({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect width="100" height="100" fill={MARCA.fundo} />
      <rect x={G.barra.x} y={G.barra.y} width={G.barra.w} height={G.barra.h} fill={MARCA.papel} />
      <rect x={G.haste.x} y={G.haste.y} width={G.haste.w} height={G.haste.h} fill={MARCA.papel} />
      <circle cx={G.ponto.cx} cy={G.ponto.cy} r={G.ponto.r} fill={MARCA.ponto} />
    </svg>
  );
}

/** Versão para o gerador de imagens do Next (só divs com estilo inline). */
export function MarcaArt({ size }: { size: number }): ReactElement {
  const p = (v: number) => (v / 100) * size;
  return (
    <div style={{ display: "flex", position: "relative", width: size, height: size, background: MARCA.fundo }}>
      <div style={{ position: "absolute", left: p(G.barra.x), top: p(G.barra.y), width: p(G.barra.w), height: p(G.barra.h), background: MARCA.papel }} />
      <div style={{ position: "absolute", left: p(G.haste.x), top: p(G.haste.y), width: p(G.haste.w), height: p(G.haste.h), background: MARCA.papel }} />
      <div
        style={{
          position: "absolute",
          left: p(G.ponto.cx - G.ponto.r),
          top: p(G.ponto.cy - G.ponto.r),
          width: p(G.ponto.r * 2),
          height: p(G.ponto.r * 2),
          borderRadius: size,
          background: MARCA.ponto,
        }}
      />
    </div>
  );
}
