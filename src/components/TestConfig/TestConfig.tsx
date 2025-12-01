import React from 'react';
import type { SettingsState } from '../../hooks/useSettings';
import './TestConfig.css';

interface TestConfigProps {
    settings: SettingsState;
    updateSetting: <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => void;
}

export const TestConfig: React.FC<TestConfigProps> = ({ settings, updateSetting }) => {
    return (
        <div className="test-config-container">
            <div className="config-group">
                <button
                    className={`config-btn ${settings.mode === 'words' ? 'active' : ''}`}
                    onClick={() => updateSetting('mode', 'words')}
                >
                    Words
                </button>
                <button
                    className={`config-btn ${settings.mode === 'custom' ? 'active' : ''}`}
                    onClick={() => updateSetting('mode', 'custom')}
                >
                    Custom
                </button>
            </div>

            {settings.mode === 'words' && (
                <>
                    <div className="divider"></div>
                    <div className="config-group">
                        {[10, 30, 50, 100].map((count) => (
                            <button
                                key={count}
                                className={`config-btn ${settings.wordCount === count ? 'active' : ''}`}
                                onClick={() => updateSetting('wordCount', count)}
                            >
                                {count}
                            </button>
                        ))}
                    </div>
                </>
            )}

            {settings.mode === 'custom' && (
                <textarea
                    className="custom-text-input-small"
                    placeholder="Paste text..."
                    value={settings.customText}
                    onChange={(e) => updateSetting('customText', e.target.value)}
                />
            )}
        </div>
    );
};
