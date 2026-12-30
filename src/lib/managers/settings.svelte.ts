const DEFAULTS = {
    showGrid: true,
    snapToGrid: true
}

export type Settings = typeof DEFAULTS;

class SettingsManager {
    settings = $state<Settings>({ ...DEFAULTS })
}

export const settingsManager = new SettingsManager()