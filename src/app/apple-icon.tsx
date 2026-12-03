import { ImageResponse } from "next/og";
import { MarcaArt } from "@/lib/marca";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Ícone da tela inicial do iPhone/iPad (o iOS aplica os cantos arredondados).
export default function AppleIcon() {
  return new ImageResponse(<MarcaArt size={180} />, { ...size });
}
