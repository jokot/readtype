import { useState, useEffect, useCallback, useRef } from 'react';
import { generateWords } from '../utils/words';
import type { SettingsState } from './useSettings';

export type GameState = 'idle' | 'running' | 'finished';

interface UseTypingEngineProps {
    wordCount: number;
    customText?: string;
    settings?: SettingsState;
}

export const useTypingEngine = ({ wordCount, customText, settings }: UseTypingEngineProps) => {
    const [words, setWords] = useState<string[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [gameState, setGameState] = useState<GameState>('idle');
    const [startTime, setStartTime] = useState<number | null>(null);
    const [endTime, setEndTime] = useState<number | null>(null);
    const [correctCharCount, setCorrectCharCount] = useState(0);
    const [errorCount, setErrorCount] = useState(0);

    // Ref to focus input
    const inputRef = useRef<HTMLInputElement>(null);

    const resetGame = useCallback(() => {
        let newWords: string[] = [];
        if (customText) {
            newWords = customText.split(/\s+/).filter(w => w.length > 0);
        } else {
            newWords = generateWords(wordCount);
        }

        if (settings?.autoSkipSymbols) {
            // Remove non-alphanumeric characters from words if autoSkipSymbols is on
            // Or we could just keep them and skip typing them. 
            // Let's strip them for simplicity as "skipping" usually implies they aren't part of the test.
            // However, user might want to see them but not type them.
            // Let's implement "strip symbols" for now as it's cleaner.
            newWords = newWords.map(w => w.replace(/[^a-zA-Z0-9]/g, ''));
        }

        setWords(newWords);
        setInputValue('');
        setCurrentWordIndex(0);
        setGameState('idle');
        setStartTime(null);
        setEndTime(null);
        setCorrectCharCount(0);
        setErrorCount(0);
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, [wordCount, customText, settings?.autoSkipSymbols]);

    useEffect(() => {
        resetGame();
    }, [resetGame]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        if (gameState === 'finished') return;

        if (gameState === 'idle') {
            setGameState('running');
            setStartTime(Date.now());
        }

        const currentWord = words[currentWordIndex];

        // Stop on error logic
        if (settings?.stopOnError) {
            const isCorrectSoFar = value.split('').every((char, index) => {
                if (index >= currentWord.length) return true; // Allow overtyping? No, usually stop on error prevents overtyping wrong chars too.
                // But let's just check the prefix.
                const targetChar = currentWord[index];
                if (settings.ignoreCapitalize) {
                    return char.toLowerCase() === targetChar.toLowerCase();
                }
                return char === targetChar;
            });

            if (!isCorrectSoFar) {
                // If not correct, don't update input value (effectively blocking input)
                // But we need to allow backspace. 
                // The 'value' comes from the input event, so it already has the new char.
                // If the new length is shorter (backspace), allow it.
                if (value.length > inputValue.length) {
                    // User typed a character.
                    // If the last character typed is wrong, ignore it.
                    return;
                }
            }
        }

        // Handle space (word completion)
        if (value.endsWith(' ')) {
            const trimmedValue = value.trim();

            // Check if word is correct
            let isWordCorrect = false;
            if (settings?.ignoreCapitalize) {
                isWordCorrect = trimmedValue.toLowerCase() === currentWord.toLowerCase();
            } else {
                isWordCorrect = trimmedValue === currentWord;
            }

            if (isWordCorrect) {
                setCorrectCharCount((prev) => prev + currentWord.length + 1); // +1 for space
            } else {
                setErrorCount((prev) => prev + 1);
            }

            setInputValue('');
            setCurrentWordIndex((prev) => {
                const nextIndex = prev + 1;
                if (nextIndex >= words.length) {
                    setGameState('finished');
                    setEndTime(Date.now());
                    return prev;
                }
                return nextIndex;
            });
        } else {
            setInputValue(value);
        }
    };

    const calculateWPM = () => {
        if (!startTime) return 0;
        const end = endTime || Date.now();
        const durationInMinutes = (end - startTime) / 60000;
        if (durationInMinutes === 0) return 0;

        // Standard WPM calculation: (all typed entries / 5) / time (min)
        // But here we can use correct characters / 5
        return Math.round((correctCharCount / 5) / durationInMinutes);
    };

    const calculateAccuracy = () => {
        const totalEntries = correctCharCount + errorCount;
        if (totalEntries === 0) return 100;
        return Math.round((correctCharCount / totalEntries) * 100);
    };

    return {
        words,
        inputValue,
        currentWordIndex,
        gameState,
        inputRef,
        handleInputChange,
        resetGame,
        wpm: calculateWPM(),
        accuracy: calculateAccuracy(),
    };
};
