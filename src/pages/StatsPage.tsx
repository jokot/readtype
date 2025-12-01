import React from 'react';
import { Dashboard } from '../components/Dashboard/Dashboard';
import { useHistory } from '../hooks/useHistory';

export const StatsPage: React.FC = () => {
    const { history, clearHistory } = useHistory();

    return (
        <div className="page-container">
            <Dashboard history={history} onClearHistory={clearHistory} />
        </div>
    );
};
