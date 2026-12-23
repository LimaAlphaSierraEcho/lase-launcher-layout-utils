import { type Ref } from "vue";
import type { LauncherContext } from "./types/layout";
export type TauriWindowOwner = LauncherContext | {
    isMaximized?: Ref<boolean>;
};
export declare class TauriUtils {
    isMaximized: Ref<boolean>;
    private readonly launcher?;
    constructor(launcher?: TauriWindowOwner);
    /**
     * Check if current environment is Tauri (desktop application) or not (web).
     * @returns true if running in Tauri, false otherwise.
     */
    isTauri(): boolean;
    /**
     * Get Tauri internal window object if available, otherwise return null.
     * @returns Promise resolving to the Tauri window object or null.
     */
    getAppWindow(): Promise<import("@tauri-apps/api/window").Window | null>;
    /**
     * Minimize the application window if running in Tauri.
     */
    minimizeWindow(): Promise<void>;
    /**
     * Toggle the maximized state of the application window if running in Tauri.
     */
    toggleMaximizeWindow(): Promise<void>;
    /**
     * Close the application window if running in Tauri.
     */
    closeWindow(): Promise<void>;
    /**
     * Check if the application window is currently maximized if running in Tauri.
     */
    checkMaximized(): Promise<boolean>;
    /**
     * Start dragging the application window.
     * @returns Promise resolving when the drag operation is started.
     */
    startDragging(): Promise<void>;
    /**
     * Set the title of the application window.
     * @param title The new title for the window.
     * @returns Promise resolving when the title is updated.
     */
    setWindowTitle(title: string): Promise<void>;
}
export default TauriUtils;
