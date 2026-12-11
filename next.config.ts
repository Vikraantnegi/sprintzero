import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a verification build (NEXT_DIST_DIR=.next-verify) run beside `next dev` without clobbering it.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Aawas 3D was listed as a build but never built; its case page is gone (11 Dec 2026).
  redirects() {
    return [{ source: "/work/aawas-3d", destination: "/#work", permanent: true }];
  },
};

export default nextConfig;
