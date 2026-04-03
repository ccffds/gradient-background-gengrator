import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;

// Enable calling `getCloudflareContext()` in `next dev`.
// See https://opennext.js.org/cloudflare/bindings#local-access-to-bindings.
// Note: Disabled on Windows due to Miniflare runtime issues
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Only initialize in non-Windows environments or when not in dev mode
if (process.platform !== 'win32' || process.env.NODE_ENV === 'production') {
  initOpenNextCloudflareForDev();
}
