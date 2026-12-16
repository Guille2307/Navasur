export interface RuntimeConfig {
  apiBaseUrl?: string;
  publicMediaBaseUrl?: string;
}

declare global {
  // Loaded from public/runtime-config.js before Angular bootstraps.
  var __NAVASUR_CONFIG__: RuntimeConfig | undefined;
}

export function runtimeConfig(): RuntimeConfig {
  return globalThis.__NAVASUR_CONFIG__ ?? {};
}
