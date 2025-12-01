import React from 'react';
import { TypingArea } from '../components/TypingArea/TypingArea';
import { TestConfig } from '../components/TestConfig/TestConfig';
import { useSettings } from '../hooks/useSettings';
import { useHistory } from '../hooks/useHistory';

export const Home: React.FC = () => {
    const { settings, updateSetting } = useSettings();
    const { addResult } = useHistory();

    const handleTestComplete = React.useCallback((wpm: number, accuracy: number) => {
        addResult(wpm, accuracy, settings.mode || 'words');
    }, [addResult, settings.mode]);

    return (
        <div className="page-container">
            <TestConfig settings={settings} updateSetting={updateSetting} />
            <TypingArea
                wordCount={settings.wordCount}
                customText={settings.mode === 'custom' ? settings.customText : undefined}
                onComplete={handleTestComplete}
                settings={settings}
            />
        </div>
    );
};
