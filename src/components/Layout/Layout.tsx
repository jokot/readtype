import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Keyboard, Settings, BarChart2 } from 'lucide-react';
import { ThemeSwitcher } from '../ThemeSwitcher/ThemeSwitcher';
import './Layout.css';

interface LayoutProps {
    children: React.ReactNode;
    headerContent?: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children, headerContent }) => {
    const location = useLocation();

    return (
        <div className="app-wrapper">
            <header className="header">
                <div className="header-inner">
                    <div className="logo">
                        <h1>TypeSpeed</h1>
                        <nav className="nav-links">
                            <Link to="/" className={location.pathname === '/' ? 'active' : ''} title="Type">
                                <Keyboard size={24} />
                            </Link>
                            <Link to="/settings" className={location.pathname === '/settings' ? 'active' : ''} title="Settings">
                                <Settings size={24} />
                            </Link>
                            <Link to="/stats" className={location.pathname === '/stats' ? 'active' : ''} title="Stats">
                                <BarChart2 size={24} />
                            </Link>
                        </nav>
                    </div>
                    <div className="header-controls">
                        <ThemeSwitcher />
                        {headerContent}
                    </div>
                </div>
            </header>
            <div className="layout-container">
                <main className="main-content">
                    {children}
                </main>
                <footer className="footer">
                    <p>© 2024 TypeSpeed. Practice your typing skills.</p>
                </footer>
            </div>
        </div>
    );
};
