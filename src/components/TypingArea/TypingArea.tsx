import React, { useEffect } from 'react';
import { useTypingEngine } from '../../hooks/useTypingEngine';
import type { SettingsState } from '../../hooks/useSettings';
import './TypingArea.css';

interface TypingAreaProps {
    wordCount?: number;
    customText?: string;
    onComplete?: (wpm: number, accuracy: number) => void;
    settings?: SettingsState;
}

export const TypingArea: React.FC<TypingAreaProps> = ({ wordCount = 30, customText, onComplete, settings }) => {
    const {
        words,
        inputValue,
        currentWordIndex,
        gameState,
        inputRef,
        handleInputChange,
        resetGame,
        wpm,
        accuracy,
    } = useTypingEngine({ wordCount, customText, settings });

    const hasSubmittedRef = React.useRef(false);

    // Reset submission flag when game restarts
    useEffect(() => {
        if (gameState === 'idle') {
            hasSubmittedRef.current = false;
        }
    }, [gameState]);

    useEffect(() => {
        if (gameState === 'finished' && onComplete && !hasSubmittedRef.current) {
            hasSubmittedRef.current = true;
            onComplete(wpm, accuracy);
        }
    }, [gameState, wpm, accuracy, onComplete]);

    // Focus input on mount and click
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, [inputRef]);

    const handleAreaClick = () => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    };

    const getFontFamily = () => {
        switch (settings?.fontFamily) {
            case 'mono': return '"Roboto Mono", "Fira Code", monospace';
            case 'sans': return '"Roboto", "Open Sans", sans-serif';
            case 'serif': return '"Merriweather", "Playfair Display", serif';
            default: return 'inherit';
        }
    };

    const getFontWeight = () => {
        switch (settings?.fontWeight) {
            case 'light': return 300;
            case 'normal': return 400;
            case 'medium': return 500;
            case 'semibold': return 600;
            case 'bold': return 700;
            default: return 400;
        }
    };

    const getLetterSpacing = () => {
        switch (settings?.letterSpacing) {
            case 'tight': return '-0.05em';
            case 'normal': return '0';
            case 'relaxed': return '0.05em';
            case 'loose': return '0.1em';
            case 'wide': return '0.2em';
            default: return '0';
        }
    };

    const areaStyle = {
        fontFamily: getFontFamily(),
        fontSize: settings ? `${settings.fontSize}px` : 'inherit',
        fontWeight: getFontWeight(),
        letterSpacing: getLetterSpacing(),
    };

    // Render words with highlighting
    const renderWords = () => {
        return words.map((word, wIndex) => {
            const isCurrentWord = wIndex === currentWordIndex;

            return (
                <div
                    key={wIndex}
                    className={`word ${isCurrentWord ? 'active' : ''}`}
                >
                    {word.split('').map((char, cIndex) => {
                        let className = 'char';

                        if (isCurrentWord) {
                            if (cIndex < inputValue.length) {
                                const typedChar = inputValue[cIndex];
                                let isCorrect = typedChar === char;
                                if (settings?.ignoreCapitalize) {
                                    isCorrect = typedChar.toLowerCase() === char.toLowerCase();
                                }
                                className += isCorrect ? ' correct' : ' incorrect';
                            }
                            if (cIndex === inputValue.length) {
                                className += ' active'; // Caret position
                                if (settings?.cursorStyle) {
                                    className += ` cursor-${settings.cursorStyle}`;
                                }
                            }
                        }

                        return (
                            <span key={cIndex} className={className}>
                                {char}
                            </span>
                        );
                    })}
                    {/* Show extra characters if user typed more than word length */}
                    {isCurrentWord && inputValue.length > word.length && (
                        <span className="char incorrect">
                            {inputValue.slice(word.length)}
                        </span>
                    )}
                    {/* Show caret at the end of word if needed */}
                    {isCurrentWord && inputValue.length === word.length && (
                        <span className={`char active cursor-${settings?.cursorStyle || 'line'}`} style={{ width: 0, display: 'inline-block' }}>&nbsp;</span>
                    )}
                </div>
            );
        });
    };

    return (
        <div className="typing-container">
            {gameState === 'running' && (
                <div className="stats">
                    <span>{wpm} WPM</span>
                    <span>{accuracy}% ACC</span>
                </div>
            )}

            <div className="word-display" onClick={handleAreaClick} style={areaStyle}>
                {renderWords()}
                <input
                    ref={inputRef}
                    type="text"
                    className="hidden-input"
                    value={inputValue}
                    onChange={handleInputChange}
                    autoFocus
                />
            </div>

            <button className="restart-btn" onClick={resetGame}>
                Restart Test
            </button>

            {gameState === 'finished' && (
                <div className="result-overlay">
                    <div className="result-card">
                        <h2>Test Complete!</h2>
                        <div className="result-stats">
                            <div className="stat-item">
                                <span className="stat-value">{wpm}</span>
                                <span className="stat-label">WPM</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-value">{accuracy}%</span>
                                <span className="stat-label">Accuracy</span>
                            </div>
                        </div>
                        <button className="restart-btn" onClick={resetGame}>
                            Try Again
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
