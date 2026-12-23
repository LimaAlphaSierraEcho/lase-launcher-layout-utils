import type { LauncherContext } from "./types/layout";
import type { Instance } from "./types/instance";
import type { MinecraftProfile } from "./types/auth";
import type { LocalInstanceInfo } from "./types/minecraft";
import type { PluginComponentInjection, PluginManagerContext } from "./types/plugin";
export declare class LauncherUtils {
    private readonly _activeTab;
    private readonly _instancesState;
    private readonly _auth;
    private readonly _minecraft;
    private readonly _views;
    private readonly launcher;
    readonly mcUtils: LauncherMCUtils;
    constructor(launcher: LauncherContext);
    get activeTab(): "instances" | "settings" | "account";
    set activeTab(value: "instances" | "settings" | "account");
    get instancesState(): LauncherContext["instancesState"] | undefined;
    get auth(): LauncherContext["auth"] | undefined;
    get minecraft(): LauncherContext["minecraft"] | undefined;
    get views(): LauncherContext["views"] | undefined;
    get plugins(): PluginManagerContext | undefined;
    getInjections(slotName: string): PluginComponentInjection[];
    executeHook(hookName: string, ...args: any[]): Promise<any[]>;
    executeCancellableHook(hookName: string, ...args: any[]): Promise<boolean>;
    handleSelectInstance(inst: Instance | any): void;
    handlePlayOnSelectedInstance(): Promise<void>;
    /**
     * Determine if the play button should be disabled.
     */
    get shouldPlayButtonBeDisabled(): boolean;
    /**
     * Get the current logo for the launcher.
     */
    getCurrentLogo(): string | undefined;
    /**
     * Get the current title for the launcher.
     */
    getCurrentTitle(): string | null;
    /**
     * Get the list of instances from the launcher state.
     */
    getInstances(): Instance[];
    /**
     * Check if a given instance is the currently active instance.
     */
    isInstanceActive(inst: Instance): boolean;
    /**
     * Get the currently selected instance from the launcher state.
     */
    getSelectedInstance(): Instance | null;
    /**
     * Get the current player profile from the authentication state.
     */
    getCurrentPlayerProfile(): MinecraftProfile | null;
    /**
     * Get the current status of the selected instance from the local statuses.
     */
    get currentInstanceStatus(): LocalInstanceInfo | null;
}
export declare class LauncherMCUtils {
    private readonly launcherUtils;
    constructor(launcherUtils: LauncherUtils);
    /**
     * Check if Minecraft is currently being installed.
     * @returns true if Minecraft is installing, false otherwise.
     */
    isMCInstalling(): boolean;
    /**
     * Check if Minecraft is currently launching.
     * @returns true if Minecraft is launching, false otherwise.
     */
    isMCLaunching(): boolean;
    /**
     * Get the current asset stage of the Minecraft installation process.
     *
     * @returns The current asset stage.
     */
    getAssetStage(): string;
    /**
     * Get the current installation progress of Minecraft.
     *
     * @returns The installation progress as a number between 0 and 1.
     */
    getInstallProgress(): number;
    /**
     * Get the current installation log of Minecraft.
     *
     * @returns The installation log as a string.
     */
    getInstallLog(): string;
}
export default LauncherUtils;
