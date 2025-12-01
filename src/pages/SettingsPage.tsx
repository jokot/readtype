import React from 'react';
import { Settings } from '../components/Settings/Settings';
import { useSettings } from '../hooks/useSettings';

export const SettingsPage: React.FC = () => {
    const { settings, updateSetting } = useSettings();

    return (
        <div className="page-container">
            <h1>Settings</h1>
            <Settings
                settings={settings}
                updateSetting={updateSetting}
            />
        </div>
    );
};
