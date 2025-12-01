import { useState, useEffect } from 'react';

export type FontFamily = 'mono' | 'sans' | 'serif';
export type FontWeight = 'light' | 'normal' | 'medium' | 'semibold' | 'bold';
export type LetterSpacing = 'tight' | 'normal' | 'relaxed' | 'loose' | 'wide';
export type CursorStyle = 'line' | 'underscore' | 'block' | 'none';

export interface SettingsState {
    fontFamily: FontFamily;
    fontSize: number;
    fontWeight: FontWeight;
    letterSpacing: LetterSpacing;
    cursorStyle: CursorStyle;
    ignoreCapitalize: boolean;
    stopOnError: boolean;
    autoSkipSymbols: boolean;
    // Game Config
    wordCount: number;
    mode: 'words' | 'custom';
    customText: string;
}

const defaultSettings: SettingsState = {
    fontFamily: 'mono',
    fontSize: 20,
    fontWeight: 'normal',
    letterSpacing: 'normal',
    cursorStyle: 'line',
    ignoreCapitalize: false,
    stopOnError: false,
    autoSkipSymbols: false,
    wordCount: 30,
    mode: 'words',
    customText: '',
};

export const useSettings = () => {
    const [settings, setSettings] = useState<SettingsState>(() => {
        const saved = localStorage.getItem('typing_settings');
        return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    });

    useEffect(() => {
        localStorage.setItem('typing_settings', JSON.stringify(settings));
    }, [settings]);

    const updateSetting = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
        setSettings((prev) => ({ ...prev, [key]: value }));
    };

    return { settings, updateSetting };
};
