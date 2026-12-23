import {
  defineComponent,
  h,
  inject,
  ref,
  onErrorCaptured,
  type PropType,
  type VNode,
} from "vue";
import type { LauncherContext } from "./types/layout";
import type { PluginComponentInjection } from "./types/plugin";

/**
 * Barrière d'erreur isolant chaque composant injecté par un plugin.
 * Si un plugin plante lors de son rendu ou cycle de vie, seule son injection
 * est désactivée sans impacter le reste du launcher ou le layout.
 */
const PluginComponentBoundary = defineComponent({
  name: "PluginComponentBoundary",
  props: {
    injectionId: {
      type: String,
      default: "",
    },
    slotName: {
      type: String,
      default: "",
    },
  },
  setup(props, { slots }) {
    const error = ref<Error | null>(null);

    onErrorCaptured((err: any) => {
      error.value = err instanceof Error ? err : new Error(String(err));
      console.error(
        `[PluginSlot] Erreur interceptée dans le composant "${props.injectionId}" du slot "${props.slotName}":`,
        err
      );
      return false; // Stoppe la propagation de l'erreur au launcher
    });

    return () => {
      if (error.value) {
        return null;
      }
      return slots.default ? slots.default() : null;
    };
  },
});

/**
 * Composant de point d'entrée pour l'injection dynamique de composants par les plugins.
 * Utilisable dans DefaultLayout ainsi que dans n'importe quel Layout personnalisé.
 */
export const PluginSlot = defineComponent({
  name: "PluginSlot",
  props: {
    /** Nom du slot d'injection (ex: "titlebar:actions", "instance:actions", "layout:top") */
    name: {
      type: String as PropType<string>,
      required: true,
    },
    /** Contexte du launcher (optionnel, injecté automatiquement si omis) */
    context: {
      type: Object as PropType<LauncherContext>,
      required: false,
      default: undefined,
    },
    /** Props arbitraires transmises aux composants injectés */
    slotProps: {
      type: Object as PropType<Record<string, any>>,
      default: () => ({}),
    },
    /** Balise HTML enveloppante optionnelle (ex: "div", "span"). Si vide, aucun conteneur n'est ajouté. */
    tag: {
      type: String as PropType<string>,
      default: "",
    },
    /** Classe CSS pour la balise conteneur si `tag` est renseigné */
    wrapperClass: {
      type: String as PropType<string>,
      default: "",
    },
  },
  setup(props, { slots }) {
    const injectedLauncher = inject<LauncherContext | null>("launcher", null);

    const resolveLauncherContext = (): LauncherContext | null => {
      if (props.context) return props.context;
      if (injectedLauncher) return injectedLauncher;
      if (typeof window !== "undefined" && (window as any).__LASE_LAUNCHER__) {
        return (window as any).__LASE_LAUNCHER__ as LauncherContext;
      }
      return null;
    };

    return () => {
      const launcher = resolveLauncherContext();
      if (!launcher || !launcher.plugins) {
        // Si aucun plugin manager disponible, afficher le fallback par défaut si présent
        return slots.default ? slots.default(props.slotProps) : null;
      }

      const injections: PluginComponentInjection[] =
        launcher.plugins.getInjections(props.name) || [];

      const renderedChildren: VNode[] = [];

      for (let i = 0; i < injections.length; i++) {
        const inj = injections[i];
        if (!inj || !inj.component) continue;

        try {
          // Résolution de l'identifiant du plugin propriétaire
          const pluginId =
            inj.pluginId ||
            (inj.id && inj.id.includes(":") ? inj.id.split(":")[0] : inj.id) ||
            "";

          const pluginContext =
            (pluginId ? launcher.plugins.getPluginContext?.(pluginId) : undefined) ||
            ({
              plugin: { id: pluginId || "unknown", name: pluginId || "Unknown" },
              launcher,
              events: { on: () => () => {}, off: () => {}, emit: () => {} },
              storage: { get: () => undefined, set: () => {}, remove: () => {}, clear: () => {} },
              log: console,
              injectComponent: () => () => {},
              removeComponent: () => {},
            } as any);

          // Vérifier la condition d'affichage éventuelle
          if (typeof inj.condition === "function") {
            const conditionResult = inj.condition(pluginContext, props.slotProps);
            if (!conditionResult) {
              continue;
            }
          }

          // Évaluer les props additionnelles
          let resolvedProps: Record<string, any> = {};
          if (typeof inj.props === "function") {
            resolvedProps = inj.props(pluginContext, props.slotProps) || {};
          } else if (inj.props && typeof inj.props === "object") {
            resolvedProps = { ...inj.props };
          }

          const injectionKey = inj.id || `${props.name}-${pluginId}-${i}`;

          const combinedProps = {
            ...props.slotProps,
            ...resolvedProps,
            launcher,
            pluginContext,
            key: injectionKey,
          };

          // Envelopper chaque composant injecté dans une barrière d'erreur
          renderedChildren.push(
            h(
              PluginComponentBoundary,
              {
                key: injectionKey,
                injectionId: injectionKey,
                slotName: props.name,
              },
              () => h(inj.component, combinedProps)
            )
          );
        } catch (err) {
          console.error(
            `[PluginSlot] Erreur lors de la préparation du composant injecté dans "${props.name}":`,
            err
          );
        }
      }

      if (renderedChildren.length === 0) {
        return slots.default ? slots.default(props.slotProps) : null;
      }

      if (props.tag && props.tag.trim()) {
        return h(
          props.tag,
          { class: props.wrapperClass || undefined },
          renderedChildren
        );
      }

      return renderedChildren;
    };
  },
});

export default PluginSlot;
