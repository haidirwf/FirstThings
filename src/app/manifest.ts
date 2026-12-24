import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FIRST THINGS. by Persulungan",
    short_name: "FIRST THINGS",
    description:
      "Platform lifestyle discovery dari Persulungan untuk menemukan produk, tempat, layanan, dan bacaan pilihan.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#D84040",
    lang: "id",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
