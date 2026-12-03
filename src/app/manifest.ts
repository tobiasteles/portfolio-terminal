import type { MetadataRoute } from "next";
import { getProfile } from "@/db/queries";

export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const profile = await getProfile();
  return {
    name: `${profile.name} | Portfólio`,
    short_name: profile.name,
    description: profile.headline,
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F3EE",
    theme_color: "#F5F3EE",
    icons: [
      { src: "/icon", sizes: "32x32", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
