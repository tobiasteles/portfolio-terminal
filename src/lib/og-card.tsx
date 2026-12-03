import type { ReactElement } from "react";
import { MarcaArt } from "@/lib/marca";

const PAPEL = "#F5F3EE";
const LINHA = "#CFC9BC";
const OLIVA = "#3D523A";
const TERRACOTA = "#B85D3B";
const TEXTO = "#181A18";
const TEXTO2 = "#4A4F4A";

function Elipse({ w, h, cor, dash, borda = 3 }: { w: number; h: number; cor: string; dash?: boolean; borda?: number }) {
  return (
    <div
      style={{
        position: "absolute",
        left: -w / 2,
        top: -h / 2,
        width: w,
        height: h,
        borderRadius: "50%",
        border: `${borda}px ${dash ? "dashed" : "solid"} ${cor}`,
        transform: "rotate(-18deg)",
      }}
    />
  );
}

function Ponto({ x, y, r, cor }: { x: number; y: number; r: number; cor: string }) {
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r * 2, background: cor }} />
  );
}

/** Cartão de compartilhamento (WhatsApp, LinkedIn, X): papel quadriculado, nome, cargo e o diagrama de órbita. */
export function ogCard({ name, headline, host }: { name: string; headline: string; host: string }): ReactElement {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: PAPEL,
        backgroundImage: `linear-gradient(${LINHA} 1px, transparent 1px), linear-gradient(90deg, ${LINHA} 1px, transparent 1px)`,
        backgroundSize: "120px 120px",
        fontWeight: 700,
      }}
    >
      {/* diagrama de órbita (centro em 965,330) */}
      <div style={{ position: "absolute", left: 965, top: 330, display: "flex" }}>
        <Elipse w={400} h={250} cor={OLIVA} />
        <Elipse w={290} h={170} cor={TERRACOTA} dash />
        <Elipse w={160} h={88} cor={OLIVA} dash borda={2} />
        <Ponto x={0} y={0} r={18} cor={TERRACOTA} />
        <Ponto x={-118} y={66} r={12} cor={OLIVA} />
        <Ponto x={128} y={-122} r={9} cor={TERRACOTA} />
      </div>

      {/* moldura de papel por trás do texto, para a grade não competir com o nome */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 740,
          height: "100%",
          padding: "52px 64px",
          background: PAPEL,
          borderRight: `1px solid ${LINHA}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <MarcaArt size={64} />
          <div
            style={{
              display: "flex",
              marginLeft: 20,
              padding: "4px 14px",
              border: `2px solid ${TERRACOTA}`,
              color: TERRACOTA,
              fontSize: 24,
            }}
          >
            {"// PORTFÓLIO"}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 84, lineHeight: 1.05, color: TEXTO }}>{name}</div>
          <div style={{ display: "flex", marginTop: 22, fontSize: 32, lineHeight: 1.3, color: OLIVA }}>{headline}</div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: TEXTO2 }}>
          <span>{host}</span>
          <span>{"15°50'S 48°03'W"}</span>
        </div>
      </div>
    </div>
  );
}
