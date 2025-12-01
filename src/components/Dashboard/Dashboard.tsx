import React, { useMemo, useState } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { Trophy, Target, Activity, Calendar as CalendarIcon } from 'lucide-react';
import type { HistoryItem } from '../../hooks/useHistory';
import './Dashboard.css';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

interface DashboardProps {
    history: HistoryItem[];
    onClearHistory: () => void;
}

type ChartType = 'area' | 'line' | 'bar' | 'step' | 'linear' | 'gradient';

export const Dashboard: React.FC<DashboardProps> = ({ history, onClearHistory }) => {
    const [speedChartDays, setSpeedChartDays] = useState(15);
    const [speedChartType, setSpeedChartType] = useState<ChartType>('gradient');
    const [accChartDays, setAccChartDays] = useState(15);
    const [accChartType, setAccChartType] = useState<ChartType>('gradient');

    const [activityView, setActivityView] = useState<'heatmap' | 'chart'>('heatmap');
    const [activityChartDays, setActivityChartDays] = useState(15);
    const [activityChartType, setActivityChartType] = useState<ChartType>('gradient');

    // --- Statistics Calculation ---
    const stats = useMemo(() => {
        if (history.length === 0) return { bestSpeed: 0, recentAccuracy: 0, totalTests: 0 };

        const bestSpeed = Math.max(...history.map(h => h.wpm));

        // Recent Accuracy (Last 10)
        // History is stored newest first, so take first 10
        const recent = history.slice(0, 10);
        const recentAccuracy = Math.round(
            recent.reduce((acc, curr) => acc + curr.accuracy, 0) / recent.length
        );

        return {
            bestSpeed,
            recentAccuracy,
            totalTests: history.length
        };
    }, [history]);

    // --- Chart Data Preparation ---
    const getChartData = (days: number) => {
        const dataMap = new Map<string, { wpmSum: number; accSum: number; count: number }>();

        // Group history by date
        history.forEach(item => {
            const dateStr = new Date(item.date).toLocaleDateString();
            if (!dataMap.has(dateStr)) {
                dataMap.set(dateStr, { wpmSum: 0, accSum: 0, count: 0 });
            }
            const entry = dataMap.get(dateStr)!;
            entry.wpmSum += item.wpm;
            entry.accSum += item.accuracy;
            entry.count += 1;
        });

        const labels: string[] = [];
        const wpmData: (number | null)[] = [];
        const accData: (number | null)[] = [];

        // Generate last 'days' days ending today
        for (let i = days - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toLocaleDateString();
            const displayDate = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

            labels.push(displayDate);

            if (dataMap.has(dateStr)) {
                const entry = dataMap.get(dateStr)!;
                wpmData.push(Math.round(entry.wpmSum / entry.count));
                accData.push(Math.round(entry.accSum / entry.count));
            } else {
                wpmData.push(0);
                accData.push(0);
            }
        }

        return { labels, wpmData, accData };
    };

    const speedData = useMemo(() => getChartData(speedChartDays), [history, speedChartDays]);
    const accData = useMemo(() => getChartData(accChartDays), [history, accChartDays]);

    const activityChartData = useMemo(() => {
        const dataMap = new Map<string, number>();
        history.forEach(item => {
            const dateStr = new Date(item.date).toLocaleDateString();
            dataMap.set(dateStr, (dataMap.get(dateStr) || 0) + 1);
        });

        const labels: string[] = [];
        const counts: number[] = [];

        for (let i = activityChartDays - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toLocaleDateString();
            const displayDate = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

            labels.push(displayDate);
            counts.push(dataMap.get(dateStr) || 0);
        }

        return { labels, counts };
    }, [history, activityChartDays]);

    // --- Heatmap Data Preparation ---
    const heatmapData = useMemo(() => {
        const today = new Date();
        const data = [];
        const countMap = new Map<string, number>();

        // Pre-calculate counts for O(N) lookup
        history.forEach(h => {
            const dateStr = new Date(h.date).toLocaleDateString();
            countMap.set(dateStr, (countMap.get(dateStr) || 0) + 1);
        });

        // Generate last 365 days
        for (let i = 364; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const dateStr = d.toLocaleDateString();

            const count = countMap.get(dateStr) || 0;

            // Determine intensity level (0-4)
            let level = 0;
            if (count > 0) level = 1;
            if (count > 5) level = 2;
            if (count > 10) level = 3;
            if (count > 20) level = 4;

            data.push({ date: d, count, level });
        }
        return data;
    }, [history]);

    // --- Chart Options ---
    const getChartConfig = (color: string, type: ChartType) => {
        const textColor = getComputedStyle(document.documentElement).getPropertyValue('--sub-color').trim();

        const commonOptions = {
            responsive: true,
            maintainAspectRatio: false,
            spanGaps: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    padding: 10,
                    cornerRadius: 4,
                    displayColors: false,
                }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: textColor },
                    beginAtZero: true,
                },
                x: {
                    grid: { display: false },
                    ticks: { color: textColor }
                }
            }
        };

        const datasetDefaults = {
            borderColor: color,
            borderWidth: 2,
            pointRadius: 4,
            pointBackgroundColor: color,
            pointBorderColor: 'var(--bg-color)',
            pointHoverRadius: 6,
        };

        switch (type) {
            case 'area':
                return {
                    options: commonOptions,
                    dataset: {
                        ...datasetDefaults,
                        fill: true,
                        tension: 0.4,
                        backgroundColor: color + '40', // 25% opacity solid
                    }
                };
            case 'line':
                return {
                    options: commonOptions,
                    dataset: {
                        ...datasetDefaults,
                        fill: false,
                        tension: 0.4,
                    }
                };
            case 'step':
                return {
                    options: commonOptions,
                    dataset: {
                        ...datasetDefaults,
                        fill: false,
                        stepped: 'middle' as const,
                    }
                };
            case 'linear':
                return {
                    options: commonOptions,
                    dataset: {
                        ...datasetDefaults,
                        fill: false,
                        tension: 0,
                    }
                };
            case 'gradient':
                return {
                    options: commonOptions,
                    dataset: {
                        ...datasetDefaults,
                        fill: true,
                        tension: 0.4,
                        backgroundColor: (context: any) => {
                            const ctx = context.chart.ctx;
                            const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                            gradient.addColorStop(0, color + '40');
                            gradient.addColorStop(1, color + '00');
                            return gradient;
                        },
                    }
                };
            case 'bar':
                return {
                    options: commonOptions,
                    dataset: {
                        ...datasetDefaults,
                        backgroundColor: color + '80', // 50% opacity
                        borderWidth: 0,
                        borderRadius: 4,
                    }
                };
            default:
                return { options: commonOptions, dataset: datasetDefaults };
        }
    };

    const renderChart = (data: (number | null)[], labels: string[], color: string, label: string, type: ChartType) => {
        const config = getChartConfig(color, type);
        const chartConfig = {
            labels: labels,
            datasets: [{
                ...config.dataset,
                data: data,
                label: label,
            }]
        };

        if (type === 'bar') {
            return <Bar data={chartConfig} options={config.options} />;
        }
        return <Line data={chartConfig} options={config.options} />;
    };

    if (history.length === 0) {
        return (
            <div className="empty-state">
                <Activity size={48} />
                <h2>No History Yet</h2>
                <p>Complete some typing tests to see your stats here!</p>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <div>
                    <h2>Advanced Stats</h2>
                    <p className="subtitle">View your typing progress and achievements</p>
                </div>
                <button className="clear-btn" onClick={onClearHistory}>Clear Data</button>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon"><Trophy size={20} /></div>
                    <div className="stat-content">
                        <span className="stat-label">All-Time Best Speed</span>
                        <div className="stat-value">{stats.bestSpeed} <span className="unit">WPM</span></div>
                        <span className="stat-desc">Your highest typing speed</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon"><Target size={20} /></div>
                    <div className="stat-content">
                        <span className="stat-label">Recent Accuracy</span>
                        <div className="stat-value">{stats.recentAccuracy}%</div>
                        <span className="stat-desc">Average of last 10 tests</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon"><Activity size={20} /></div>
                    <div className="stat-content">
                        <span className="stat-label">Total Tests</span>
                        <div className="stat-value">{stats.totalTests}</div>
                        <span className="stat-desc">Total completed tests</span>
                    </div>
                </div>
            </div>

            {/* Activity Heatmap / Chart */}
            <div className="section-card">
                <div className="section-header">
                    <div className="section-title">
                        <CalendarIcon size={18} />
                        <h3>Typing Activity</h3>
                    </div>
                    <div className="chart-controls">
                        <select
                            className="chart-select"
                            value={activityView}
                            onChange={(e) => setActivityView(e.target.value as 'heatmap' | 'chart')}
                        >
                            <option value="heatmap">Heatmap</option>
                            <option value="chart">Chart</option>
                        </select>

                        {activityView === 'chart' && (
                            <>
                                <select
                                    className="chart-select"
                                    value={activityChartType}
                                    onChange={(e) => setActivityChartType(e.target.value as ChartType)}
                                >
                                    <option value="gradient">Gradient</option>
                                    <option value="area">Area</option>
                                    <option value="line">Line</option>
                                    <option value="bar">Bar</option>
                                    <option value="step">Step</option>
                                    <option value="linear">Linear</option>
                                </select>
                                <select
                                    className="chart-select"
                                    value={activityChartDays}
                                    onChange={(e) => setActivityChartDays(Number(e.target.value))}
                                >
                                    <option value={7}>Last 7 Days</option>
                                    <option value={15}>Last 15 Days</option>
                                    <option value={30}>Last 30 Days</option>
                                </select>
                            </>
                        )}
                        {activityView === 'heatmap' && (
                            <span className="section-subtitle">Last 365 Days</span>
                        )}
                    </div>
                </div>

                {activityView === 'heatmap' ? (
                    <div className="heatmap-container">
                        <div className="heatmap-grid">
                            {heatmapData.map((day, i) => (
                                <div
                                    key={i}
                                    className={`heatmap-cell level-${day.level}`}
                                    title={`${day.date.toLocaleDateString()}: ${day.count} tests`}
                                />
                            ))}
                        </div>
                        <div className="heatmap-legend">
                            <span>Less</span>
                            <div className="heatmap-cell level-0"></div>
                            <div className="heatmap-cell level-1"></div>
                            <div className="heatmap-cell level-2"></div>
                            <div className="heatmap-cell level-3"></div>
                            <div className="heatmap-cell level-4"></div>
                            <span>More</span>
                        </div>
                    </div>
                ) : (
                    <div className="chart-wrapper">
                        {renderChart(activityChartData.counts, activityChartData.labels, '#ff9800', 'Tests', activityChartType)}
                    </div>
                )}
            </div>

            {/* Speed Chart */}
            <div className="section-card">
                <div className="section-header">
                    <div className="section-title">
                        <Activity size={18} />
                        <h3>Speed Trend</h3>
                    </div>
                    <div className="chart-controls">
                        <select
                            className="chart-select"
                            value={speedChartType}
                            onChange={(e) => setSpeedChartType(e.target.value as ChartType)}
                        >
                            <option value="gradient">Gradient</option>
                            <option value="area">Area</option>
                            <option value="line">Line</option>
                            <option value="bar">Bar</option>
                            <option value="step">Step</option>
                            <option value="linear">Linear</option>
                        </select>
                        <select
                            className="chart-select"
                            value={speedChartDays}
                            onChange={(e) => setSpeedChartDays(Number(e.target.value))}
                        >
                            <option value={7}>Last 7 Days</option>
                            <option value={15}>Last 15 Days</option>
                            <option value={30}>Last 30 Days</option>
                        </select>
                    </div>
                </div>
                <div className="chart-wrapper">
                    {renderChart(speedData.wpmData, speedData.labels, '#4caf50', 'WPM', speedChartType)}
                </div>
            </div>

            {/* Accuracy Chart */}
            <div className="section-card">
                <div className="section-header">
                    <div className="section-title">
                        <Target size={18} />
                        <h3>Accuracy Trend</h3>
                    </div>
                    <div className="chart-controls">
                        <select
                            className="chart-select"
                            value={accChartType}
                            onChange={(e) => setAccChartType(e.target.value as ChartType)}
                        >
                            <option value="gradient">Gradient</option>
                            <option value="area">Area</option>
                            <option value="line">Line</option>
                            <option value="bar">Bar</option>
                            <option value="step">Step</option>
                            <option value="linear">Linear</option>
                        </select>
                        <select
                            className="chart-select"
                            value={accChartDays}
                            onChange={(e) => setAccChartDays(Number(e.target.value))}
                        >
                            <option value={7}>Last 7 Days</option>
                            <option value={15}>Last 15 Days</option>
                            <option value={30}>Last 30 Days</option>
                        </select>
                    </div>
                </div>
                <div className="chart-wrapper">
                    {renderChart(accData.accData, accData.labels, '#2196f3', 'Accuracy', accChartType)}
                </div>
            </div>
        </div>
    );
};
