const DEFAULTS = {
    // grid
    showGrid: true,
    snapToGrid: true,

    // curve tool
    applyCurve: true
}

export type Settings = typeof DEFAULTS;

class SettingsManager {
    settings = $state<Settings>({ ...DEFAULTS })
}

export const settingsManager = new SettingsManager()