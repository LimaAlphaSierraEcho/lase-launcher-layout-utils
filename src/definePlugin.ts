import type { LasePlugin } from "./types/plugin";

/**
 * Helper d'inférence TypeScript pour créer un plugin LASE Launcher
 */
export function definePlugin(plugin: LasePlugin): LasePlugin {
  return plugin;
}
