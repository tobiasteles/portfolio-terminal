import { ImageResponse } from "next/og";
import { MarcaArt } from "@/lib/marca";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

// Favicon: a marca do site (T de papel sobre oliva, com o ponto terracota).
export default function Icon() {
  return new ImageResponse(<MarcaArt size={32} />, { ...size });
}
