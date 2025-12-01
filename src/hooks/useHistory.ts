import { useState, useEffect } from 'react';

export interface HistoryItem {
    id: string;
    wpm: number;
    accuracy: number;
    date: number;
    mode: 'words' | 'custom';
}

export const useHistory = () => {
    const [history, setHistory] = useState<HistoryItem[]>(() => {
        const saved = localStorage.getItem('typing_history');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('typing_history', JSON.stringify(history));
    }, [history]);

    const addResult = (wpm: number, accuracy: number, mode: 'words' | 'custom') => {
        const newItem: HistoryItem = {
            id: crypto.randomUUID(),
            wpm,
            accuracy,
            date: Date.now(),
            mode,
        };
        setHistory((prev) => [newItem, ...prev]);
    };

    const clearHistory = () => {
        setHistory([]);
    };

    return { history, addResult, clearHistory };
};
