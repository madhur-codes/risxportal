import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RISX Portal",
    short_name: "RISX Portal",
    description:
      "Digital and social media account services with Razorpay checkout and live order tracking.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f5fa",
    theme_color: "#3b0a6b",
  };
}
