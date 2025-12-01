import React from 'react';
import { Palette, Type, Keyboard } from 'lucide-react';
import type { SettingsState, FontFamily, FontWeight, LetterSpacing, CursorStyle } from '../../hooks/useSettings';
import { ThemeSwitcher } from '../ThemeSwitcher/ThemeSwitcher';
import './Settings.css';

interface SettingsProps {
    settings: SettingsState;
    updateSetting: <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, updateSetting }) => {

    const getFontFamily = (family: FontFamily) => {
        switch (family) {
            case 'mono': return '"Roboto Mono", "Fira Code", monospace';
            case 'sans': return '"Roboto", "Open Sans", sans-serif';
            case 'serif': return '"Merriweather", "Playfair Display", serif';
        }
    };

    const getFontWeight = (weight: FontWeight) => {
        switch (weight) {
            case 'light': return 300;
            case 'normal': return 400;
            case 'medium': return 500;
            case 'semibold': return 600;
            case 'bold': return 700;
        }
    };

    const getLetterSpacing = (spacing: LetterSpacing) => {
        switch (spacing) {
            case 'tight': return '-0.05em';
            case 'normal': return '0';
            case 'relaxed': return '0.05em';
            case 'loose': return '0.1em';
            case 'wide': return '0.2em';
        }
    };

    const previewStyle = {
        fontFamily: getFontFamily(settings.fontFamily),
        fontSize: `${settings.fontSize}px`,
        fontWeight: getFontWeight(settings.fontWeight),
        letterSpacing: getLetterSpacing(settings.letterSpacing),
    };

    return (
        <div className="settings-wrapper" style={{ width: '100%', maxWidth: '900px' }}>

            {/* Theme Section */}
            <div className="settings-section">
                <div className="section-header">
                    <div className="section-title">
                        <Palette size={18} />
                        <h3>Theme</h3>
                    </div>
                </div>
                <div className="settings-grid">
                    <div className="control-group">
                        <label>Theme Style</label>
                        <ThemeSwitcher variant="select" align="left" />
                    </div>

                </div>
            </div>

            {/* Appearance Section */}
            <div className="settings-section">
                <div className="section-header">
                    <div className="section-title">
                        <Type size={18} />
                        <h3>Appearance</h3>
                    </div>
                </div>
                <div className="settings-grid">
                    <div className="control-group">
                        <label>Font Family</label>
                        <select
                            value={settings.fontFamily}
                            onChange={(e) => updateSetting('fontFamily', e.target.value as FontFamily)}
                        >
                            <option value="mono">Monospace</option>
                            <option value="sans">Sans Serif</option>
                            <option value="serif">Serif</option>
                        </select>
                    </div>

                    <div className="control-group">
                        <label>Font Size ({settings.fontSize}px)</label>
                        <input
                            type="range"
                            min="12"
                            max="32"
                            value={settings.fontSize}
                            onChange={(e) => updateSetting('fontSize', parseInt(e.target.value))}
                        />
                    </div>

                    <div className="control-group">
                        <label>Font Weight</label>
                        <select
                            value={settings.fontWeight}
                            onChange={(e) => updateSetting('fontWeight', e.target.value as FontWeight)}
                        >
                            <option value="light">Light</option>
                            <option value="normal">Normal</option>
                            <option value="medium">Medium</option>
                            <option value="semibold">Semi Bold</option>
                            <option value="bold">Bold</option>
                        </select>
                    </div>

                    <div className="control-group">
                        <label>Letter Spacing</label>
                        <select
                            value={settings.letterSpacing}
                            onChange={(e) => updateSetting('letterSpacing', e.target.value as LetterSpacing)}
                        >
                            <option value="tight">Tight</option>
                            <option value="normal">Normal</option>
                            <option value="relaxed">Relaxed</option>
                            <option value="loose">Loose</option>
                            <option value="wide">Wide</option>
                        </select>
                    </div>

                    <div className="control-group">
                        <label>Cursor Style</label>
                        <select
                            value={settings.cursorStyle}
                            onChange={(e) => updateSetting('cursorStyle', e.target.value as CursorStyle)}
                        >
                            <option value="line">Line</option>
                            <option value="underscore">Underscore</option>
                            <option value="block">Block</option>
                            <option value="none">None</option>
                        </select>
                    </div>
                </div>

                <div className="font-preview" style={previewStyle}>
                    The quick brown fox jumps over the lazy dog.
                </div>
            </div>

            {/* Behavior Section */}
            <div className="settings-section">
                <div className="section-header">
                    <div className="section-title">
                        <Keyboard size={18} />
                        <h3>Behavior</h3>
                    </div>
                </div>
                <div className="settings-grid">
                    <label className="toggle-group">
                        <input
                            type="checkbox"
                            checked={settings.ignoreCapitalize}
                            onChange={(e) => updateSetting('ignoreCapitalize', e.target.checked)}
                        />
                        Ignore Capitalize
                    </label>

                    <label className="toggle-group">
                        <input
                            type="checkbox"
                            checked={settings.stopOnError}
                            onChange={(e) => updateSetting('stopOnError', e.target.checked)}
                        />
                        Stop on Error
                    </label>

                    <label className="toggle-group">
                        <input
                            type="checkbox"
                            checked={settings.autoSkipSymbols}
                            onChange={(e) => updateSetting('autoSkipSymbols', e.target.checked)}
                        />
                        Auto Skip Symbols
                    </label>
                </div>
            </div>
        </div>
    );
};
