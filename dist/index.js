import "./types/index.js";
import { defineComponent as e, h as t, inject as n, onErrorCaptured as r, ref as i } from "vue";
//#region src/LauncherUtils.ts
var a = class {
	_activeTab;
	_instancesState;
	_auth;
	_minecraft;
	_views;
	launcher;
	mcUtils;
	constructor(e) {
		this.launcher = e, this._activeTab = e?.activeTab || i("instances"), this._instancesState = e?.instancesState, this._auth = e?.auth, this._minecraft = e?.minecraft, this._views = e?.views, this.mcUtils = new o(this);
	}
	get activeTab() {
		return this._activeTab.value;
	}
	set activeTab(e) {
		this._activeTab.value = e;
	}
	get instancesState() {
		return this._instancesState;
	}
	get auth() {
		return this._auth;
	}
	get minecraft() {
		return this._minecraft;
	}
	get views() {
		return this._views;
	}
	get plugins() {
		return this.launcher?.plugins;
	}
	getInjections(e) {
		return this.launcher?.plugins?.getInjections(e) || [];
	}
	async executeHook(e, ...t) {
		return await this.launcher?.plugins?.executeHook(e, ...t) || [];
	}
	async executeCancellableHook(e, ...t) {
		return await this.launcher?.plugins?.executeCancellableHook(e, ...t) ?? !0;
	}
	handleSelectInstance(e) {
		this.instancesState?.selectedInstance && (this.instancesState.selectedInstance.value = e), this.activeTab = "instances";
	}
	async handlePlayOnSelectedInstance() {
		if (this.instancesState?.selectedInstance?.value && this.launcher?.onPrimaryAction) return await this.launcher.onPrimaryAction(this.instancesState.selectedInstance.value);
	}
	get shouldPlayButtonBeDisabled() {
		return !!(this.minecraft?.installing?.value || this.minecraft?.isLaunching?.value || this.minecraft?.isGameRunning?.value || this.instancesState?.loading?.value || !this.instancesState?.selectedInstance?.value);
	}
	getCurrentLogo() {
		return this._instancesState?.currentLauncherIcon?.value;
	}
	getCurrentTitle() {
		return this._instancesState?.currentLauncherTitle?.value ?? null;
	}
	getInstances() {
		return (this._instancesState?.instances || i([])).value;
	}
	isInstanceActive(e) {
		return this._instancesState?.selectedInstance?.value?.slug === e.slug;
	}
	getSelectedInstance() {
		return this._instancesState?.selectedInstance?.value || null;
	}
	getCurrentPlayerProfile() {
		return this._auth?.playerProfile?.value || null;
	}
	get currentInstanceStatus() {
		let e = this._instancesState?.selectedInstance?.value?.slug;
		return !e || !this._instancesState?.localStatuses?.value ? null : this._instancesState.localStatuses.value[e] || null;
	}
}, o = class {
	launcherUtils;
	constructor(e) {
		this.launcherUtils = e, this.launcherUtils = e;
	}
	isMCInstalling() {
		return !!this.launcherUtils.minecraft?.installing?.value;
	}
	isMCLaunching() {
		return !!this.launcherUtils.minecraft?.isLaunching?.value;
	}
	getAssetStage() {
		return this.launcherUtils.minecraft?.assetStage?.value || "Downloading...";
	}
	getInstallProgress() {
		return this.launcherUtils.minecraft?.installProgress?.value || 0;
	}
	getInstallLog() {
		return this.launcherUtils.minecraft?.installLog?.value || "";
	}
}, s = class {
	isMaximized;
	launcher;
	constructor(e) {
		this.launcher = e, this.isMaximized = e?.isMaximized || i(!1);
	}
	isTauri() {
		return typeof window < "u" && !!window.__TAURI_INTERNALS__;
	}
	async getAppWindow() {
		if (!this.isTauri()) return null;
		try {
			let { getCurrentWindow: e } = await import("@tauri-apps/api/window");
			return e();
		} catch (e) {
			return console.warn("Failed to import @tauri-apps/api/window:", e), null;
		}
	}
	async minimizeWindow() {
		if (this.isTauri()) try {
			let e = await this.getAppWindow();
			e && await e.minimize();
		} catch (e) {
			console.warn("Minimize error:", e);
		}
	}
	async toggleMaximizeWindow() {
		if (this.isTauri()) try {
			let e = await this.getAppWindow();
			if (e) {
				await e.toggleMaximize();
				let t = await e.isMaximized();
				this.isMaximized.value = t;
				return;
			}
		} catch (e) {
			console.warn("Maximize error:", e);
		}
		this.isMaximized.value = !this.isMaximized.value;
	}
	async closeWindow() {
		if (this.isTauri()) try {
			let e = await this.getAppWindow();
			e && await e.close();
		} catch (e) {
			console.warn("Close error:", e);
		}
	}
	async checkMaximized() {
		if (this.isTauri()) try {
			let e = await this.getAppWindow();
			if (e) {
				let t = await e.isMaximized();
				return this.isMaximized.value = t, t;
			}
		} catch (e) {
			console.warn("Check maximized error:", e);
		}
		return this.isMaximized.value;
	}
	async startDragging() {
		if (this.isTauri()) try {
			let e = await this.getAppWindow();
			e && await e.startDragging();
		} catch (e) {
			console.warn("Start dragging error:", e);
		}
	}
	async setWindowTitle(e) {
		if (this.isTauri()) try {
			let t = await this.getAppWindow();
			t && await t.setTitle(e);
		} catch (e) {
			console.warn("Set title error:", e);
		}
	}
}, c = e({
	name: "PluginComponentBoundary",
	props: {
		injectionId: {
			type: String,
			default: ""
		},
		slotName: {
			type: String,
			default: ""
		}
	},
	setup(e, { slots: t }) {
		let n = i(null);
		return r((t) => (n.value = t instanceof Error ? t : Error(String(t)), console.error(`[PluginSlot] Erreur interceptée dans le composant "${e.injectionId}" du slot "${e.slotName}":`, t), !1)), () => n.value ? null : t.default ? t.default() : null;
	}
}), l = e({
	name: "PluginSlot",
	props: {
		name: {
			type: String,
			required: !0
		},
		context: {
			type: Object,
			required: !1,
			default: void 0
		},
		slotProps: {
			type: Object,
			default: () => ({})
		},
		tag: {
			type: String,
			default: ""
		},
		wrapperClass: {
			type: String,
			default: ""
		}
	},
	setup(e, { slots: r }) {
		let i = n("launcher", null), a = () => e.context ? e.context : i || (typeof window < "u" && window.__LASE_LAUNCHER__ ? window.__LASE_LAUNCHER__ : null);
		return () => {
			let n = a();
			if (!n || !n.plugins) return r.default ? r.default(e.slotProps) : null;
			let i = n.plugins.getInjections(e.name) || [], o = [];
			for (let r = 0; r < i.length; r++) {
				let a = i[r];
				if (a && a.component) try {
					let i = a.pluginId || (a.id && a.id.includes(":") ? a.id.split(":")[0] : a.id) || "", s = (i ? n.plugins.getPluginContext?.(i) : void 0) || {
						plugin: {
							id: i || "unknown",
							name: i || "Unknown"
						},
						launcher: n,
						events: {
							on: () => () => {},
							off: () => {},
							emit: () => {}
						},
						storage: {
							get: () => void 0,
							set: () => {},
							remove: () => {},
							clear: () => {}
						},
						log: console,
						injectComponent: () => () => {},
						removeComponent: () => {}
					};
					if (typeof a.condition == "function" && !a.condition(s, e.slotProps)) continue;
					let l = {};
					typeof a.props == "function" ? l = a.props(s, e.slotProps) || {} : a.props && typeof a.props == "object" && (l = { ...a.props });
					let u = a.id || `${e.name}-${i}-${r}`, d = {
						...e.slotProps,
						...l,
						launcher: n,
						pluginContext: s,
						key: u
					};
					o.push(t(c, {
						key: u,
						injectionId: u,
						slotName: e.name
					}, () => t(a.component, d)));
				} catch (t) {
					console.error(`[PluginSlot] Erreur lors de la préparation du composant injecté dans "${e.name}":`, t);
				}
			}
			return o.length === 0 ? r.default ? r.default(e.slotProps) : null : e.tag && e.tag.trim() ? t(e.tag, { class: e.wrapperClass || void 0 }, o) : o;
		};
	}
});
//#endregion
//#region src/definePlugin.ts
function u(e) {
	return e;
}
//#endregion
//#region src/index.ts
var d = a;
//#endregion
export { o as LauncherMCUtils, a as LauncherUtils, l as PluginSlot, s as TauriUtils, d as default, u as definePlugin };
