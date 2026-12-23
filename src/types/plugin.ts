import type { Component, Ref, ComputedRef } from "vue";
import type { LauncherContext } from "./layout";
import type { Instance } from "./instance";
import type { MinecraftProfile } from "./auth";

/**
 * Noms standardisés des points d'injection (slots) du launcher.
 * Tout nom de slot personnalisé reste autorisé pour les layouts tiers.
 */
export type StandardPluginSlotName =
  | "titlebar:leading"
  | "titlebar:center"
  | "titlebar:actions"
  | "bottombar:left"
  | "bottombar:dock"
  | "bottombar:right"
  | "instance:header"
  | "instance:details"
  | "instance:actions"
  | "instance:bottom"
  | "settings:top"
  | "settings:bottom"
  | "account:card"
  | "account:actions"
  | "layout:top"
  | "layout:bottom"
  | "layout:sidebar"
  | "layout:overlay";

export type PluginSlotName = StandardPluginSlotName | (string & {});

/**
 * Injection d'un composant Vue dans un point d'entrée / slot
 */
export interface PluginComponentInjection {
  /** Identifiant unique pour cette injection (généré si absent) */
  id?: string;
  /** Identifiant du plugin propriétaire (assigné automatiquement si omis) */
  pluginId?: string;
  /** Nom du slot d'injection visé */
  slot: PluginSlotName;
  /** Composant Vue à instancier */
  component: Component;
  /** Priorité d'affichage dans le slot (plus petit = affiché en premier, défaut 100) */
  order?: number;
  /** Props statiques ou dynamiques à passer au composant */
  props?: Record<string, any> | ((context: PluginContext, slotProps?: Record<string, any>) => Record<string, any>);
  /** Condition dynamique d'affichage */
  condition?: (context: PluginContext, slotProps?: Record<string, any>) => boolean;
}

/**
 * Bus d'évènements pour la communication inter-plugins et avec le launcher
 */
export interface PluginEventBus {
  on(event: string, callback: (...args: any[]) => void): () => void;
  off(event: string, callback: (...args: any[]) => void): void;
  emit(event: string, ...args: any[]): void;
}

/**
 * Stockage persistant isolé par plugin
 */
export interface PluginStorage {
  get<T = any>(key: string, defaultValue?: T): T | undefined;
  set<T = any>(key: string, value: T): void;
  remove(key: string): void;
  clear(): void;
}

/**
 * Contexte fourni à chaque plugin lors de son initialisation et de ses hooks
 */
export interface PluginContext {
  /** Métadonnées du plugin */
  readonly plugin: Readonly<LasePlugin>;
  /** Contexte réactif complet du Launcher */
  readonly launcher: LauncherContext;
  /** Bus d'événements */
  readonly events: PluginEventBus;
  /** Espace de stockage persistant */
  readonly storage: PluginStorage;
  /** Outil de logs préfixés par le plugin */
  readonly log: {
    info(...args: any[]): void;
    warn(...args: any[]): void;
    error(...args: any[]): void;
    debug(...args: any[]): void;
  };
  /** Enregistrer dynamiquement un composant après l'initialisation */
  injectComponent(injection: PluginComponentInjection): () => void;
  /** Retirer un composant dynamiquement injecté */
  removeComponent(injectionId: string): void;
}

/**
 * Hooks fonctionnels déclenchés par le launcher aux moments clés
 */
export interface PluginFunctionalHooks {
  /** Déclenché avant le lancement d'une instance. Renvoyer `false` ou `{ cancel: true }` annule le lancement. */
  onBeforeLaunch?(instance: Instance, context: PluginContext): Promise<boolean | { cancel: boolean; reason?: string } | void> | boolean | { cancel: boolean; reason?: string } | void;
  /** Déclenché après le lancement réussi du jeu */
  onAfterLaunch?(instance: Instance, context: PluginContext): Promise<void> | void;
  /** Déclenché lors de la sélection d'une instance de jeu */
  onInstanceSelect?(instance: Instance | null, context: PluginContext): void;
  /** Déclenché lors du changement d'onglet ("instances" | "settings" | "account") */
  onTabChange?(tab: "instances" | "settings" | "account", context: PluginContext): void;
  /** Déclenché lors de la connexion ou déconnexion du compte joueur */
  onAuthChange?(profile: MinecraftProfile | null, context: PluginContext): void;
  /** Déclenché lors du changement ou rechargement du layout */
  onLayoutChange?(layoutUrl: string, context: PluginContext): void;
  /** Entrypoint alias: déclenché à l'enregistrement du plugin */
  onInit?(context: PluginContext): Promise<void> | void;
  /** Entrypoint alias: déclenché quand le launcher est prêt */
  onReady?(context: PluginContext): Promise<void> | void;
  /** Entrypoint alias: déclenché au déchargement du plugin */
  onDestroy?(context: PluginContext): Promise<void> | void;
  /** Hooks libres ou personnalisés */
  [customHook: string]: ((...args: any[]) => any) | undefined;
}

/**
 * Définition complète d'un plugin LASE
 */
export interface LasePlugin {
  /** Identifiant unique du plugin (ex: "discord-rpc", "server-status") */
  id: string;
  /** Nom lisible du plugin */
  name: string;
  /** Version du plugin */
  version?: string;
  /** Description du plugin */
  description?: string;
  /** Auteur du plugin */
  author?: string;
  /** Activé par défaut (défaut true) */
  enabled?: boolean;
  /** Ordre d'exécution prioritaire (plus petit = prioritaire, défaut 100) */
  order?: number;

  /** Entrypoint: Déclenché à l'enregistrement du plugin */
  onInit?(context: PluginContext): Promise<void> | void;
  /** Entrypoint: Déclenché quand le launcher est complètement monté et prêt */
  onReady?(context: PluginContext): Promise<void> | void;
  /** Entrypoint: Déclenché au déchargement du plugin */
  onDestroy?(context: PluginContext): Promise<void> | void;

  /** Points d'entrée pour les évènements launcher */
  hooks?: PluginFunctionalHooks;

  /** Composants Vue injectés dans les slots de l'interface */
  injections?: PluginComponentInjection[];
}

/**
 * Interface du gestionnaire de plugins exposé dans LauncherContext
 */
export interface PluginManagerContext {
  /** Liste réactive des plugins enregistrés */
  registeredPlugins: Ref<LasePlugin[]>;
  /** Enregistrer et activer un plugin */
  registerPlugin: (plugin: LasePlugin) => Promise<void>;
  /** Désenregistrer un plugin */
  unregisterPlugin: (pluginId: string) => Promise<void>;
  /** Activer un plugin désactivé */
  enablePlugin: (pluginId: string) => Promise<void>;
  /** Désactiver temporairement un plugin */
  disablePlugin: (pluginId: string) => Promise<void>;
  /** Obtenir les injections actives pour un slot donné */
  getInjections: (slotName: string) => PluginComponentInjection[];
  /** Exécuter un hook sur tous les plugins actifs */
  executeHook: (hookName: string, ...args: any[]) => Promise<any[]>;
  /** Exécuter un hook annulable (ex: onBeforeLaunch) */
  executeCancellableHook: (hookName: string, ...args: any[]) => Promise<boolean>;
  /** Obtenir le contexte d'un plugin */
  getPluginContext?: (pluginId: string) => PluginContext | undefined;
  /** Composant PluginSlot prêt à l'emploi */
  PluginSlot?: Component;
}
