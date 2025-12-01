import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check, ChevronDown } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import type { ThemeName } from '../../hooks/useTheme';
import './ThemeSwitcher.css';

interface ThemeSwitcherProps {
    variant?: 'icon' | 'select';
    align?: 'left' | 'right';
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
    variant = 'icon',
    align = 'right'
}) => {
    const { theme, setTheme } = useTheme();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const themes: { name: string; value: ThemeName; group: 'Dark' | 'Light' }[] = [
        { name: 'Default Dark', value: 'dark-default', group: 'Dark' },
        { name: 'Catppuccin Mocha', value: 'dark-catppuccin-mocha', group: 'Dark' },
        { name: 'Nord', value: 'dark-nord', group: 'Dark' },
        { name: 'Rose Pine', value: 'dark-rose-pine', group: 'Dark' },
        { name: 'Black Metal', value: 'dark-black-metal', group: 'Dark' },
        { name: 'Gray Scale', value: 'dark-gray-scale', group: 'Dark' },
        { name: 'Default Light', value: 'light-default', group: 'Light' },
        { name: 'Catppuccin Latte', value: 'light-catppuccin-latte', group: 'Light' },
        { name: 'Rose Pine Dawn', value: 'light-rose-pine-dawn', group: 'Light' },
        { name: 'Bamboo Light', value: 'light-bamboo', group: 'Light' },
        { name: 'Sage Light', value: 'light-sage', group: 'Light' },
    ];

    const currentThemeName = themes.find(t => t.value === theme)?.name || 'Select Theme';

    const themeColors: Record<ThemeName, string[]> = {
        'dark-default': ['#1a1a1a', '#e0e0e0', '#4caf50'],
        'dark-catppuccin-mocha': ['#1e1e2e', '#cdd6f4', '#cba6f7'],
        'dark-nord': ['#2e3440', '#d8dee9', '#88c0d0'],
        'dark-rose-pine': ['#191724', '#e0def4', '#eb6f92'],
        'dark-black-metal': ['#000000', '#a0a0a0', '#990000'],
        'dark-gray-scale': ['#222222', '#eeeeee', '#ffffff'],
        'light-default': ['#ffffff', '#333333', '#2e7d32'],
        'light-catppuccin-latte': ['#eff1f5', '#4c4f69', '#8839ef'],
        'light-rose-pine-dawn': ['#faf4ed', '#575279', '#b4637a'],
        'light-bamboo': ['#f1f5f9', '#334155', '#10b981'],
        'light-sage': ['#e9ece9', '#2c3e50', '#556b2f'],
    };

    return (
        <div className={`theme-switcher ${variant}`} ref={dropdownRef}>
            {variant === 'icon' ? (
                <button
                    className={`theme-toggle-btn ${isOpen ? 'active' : ''}`}
                    onClick={() => setIsOpen(!isOpen)}
                    title="Change Theme"
                >
                    <Palette size={20} />
                </button>
            ) : (
                <button
                    className={`theme-select-btn ${isOpen ? 'active' : ''}`}
                    onClick={() => setIsOpen(!isOpen)}
                    title="Change Theme"
                >
                    <span>{currentThemeName}</span>
                    <ChevronDown size={16} />
                </button>
            )}

            {isOpen && (
                <div className={`theme-dropdown ${align}`}>
                    <div className="theme-group">
                        <div className="group-title">Dark Themes</div>
                        {themes.filter(t => t.group === 'Dark').map((t) => (
                            <button
                                key={t.value}
                                className={`theme-option ${theme === t.value ? 'selected' : ''}`}
                                onClick={() => {
                                    setTheme(t.value);
                                    setIsOpen(false);
                                }}
                            >
                                <div className="theme-info">
                                    <span>{t.name}</span>
                                    {theme === t.value && <Check size={16} className="check-icon" />}
                                </div>
                                <div className="theme-palette">
                                    {themeColors[t.value]?.map((color, index) => (
                                        <div
                                            key={index}
                                            className="palette-circle"
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            </button>
                        ))}
                    </div>
                    <div className="divider"></div>
                    <div className="theme-group">
                        <div className="group-title">Light Themes</div>
                        {themes.filter(t => t.group === 'Light').map((t) => (
                            <button
                                key={t.value}
                                className={`theme-option ${theme === t.value ? 'selected' : ''}`}
                                onClick={() => {
                                    setTheme(t.value);
                                    setIsOpen(false);
                                }}
                            >
                                <div className="theme-info">
                                    <span>{t.name}</span>
                                    {theme === t.value && <Check size={16} className="check-icon" />}
                                </div>
                                <div className="theme-palette">
                                    {themeColors[t.value]?.map((color, index) => (
                                        <div
                                            key={index}
                                            className="palette-circle"
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
