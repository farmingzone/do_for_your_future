import React, { useEffect, useState } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    Cell
} from 'recharts';
import {
    TicketIcon,
    CheckCircle,
    Clock,
    AlertTriangle,
    TrendingUp
} from 'lucide-react';
import apiClient from '../api/client';

const COLORS = ['#38bdf8', '#fbbf24', '#f87171', '#4ade80'];

const StatCard: React.FC<{ title: string; value: string | number; icon: any; trend?: string; color: string }> = ({
    title, value, icon: Icon, trend, color
}) => (
    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-sm transition-transform hover:scale-[1.02]">
        <div className="flex items-center justify-between mb-4">
            <div className={`p-2 rounded-xl border ${color}`}>
                <Icon className="w-6 h-6" />
            </div>
            {trend && (
                <span className="flex items-center gap-1 text-xs font-medium text-emerald-400">
                    <TrendingUp className="w-3 h-3" />
                    {trend}
                </span>
            )}
        </div>
        <div className="flex flex-col">
            <span className="text-slate-400 text-sm font-medium">{title}</span>
            <span className="text-3xl font-bold text-white mt-1">{value}</span>
        </div>
    </div>
);

const Dashboard: React.FC = () => {
    const [summary, setSummary] = useState<any>(null);
    const [statusData, setStatusData] = useState<any[]>([]);
    const [timeSeries, setTimeSeries] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [summRes, statusRes, tsRes] = await Promise.all([
                    apiClient.get('/metrics/summary'),
                    apiClient.get('/metrics/by-status'),
                    apiClient.get('/metrics/timeseries')
                ]);
                setSummary(summRes.data);
                setStatusData(statusRes.data);
                setTimeSeries(tsRes.data);
            } catch (error) {
                console.error('Failed to fetch metrics:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-full">
            <div className="animate-pulse text-slate-500">Loading metrics...</div>
        </div>
    );

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Tickets"
                    value={summary?.total_tickets || 0}
                    icon={TicketIcon}
                    color="text-primary-400 border-primary-400/20 bg-primary-400/10"
                />
                <StatCard
                    title="Open Tickets"
                    value={summary?.open_tickets || 0}
                    icon={Clock}
                    color="text-amber-400 border-amber-400/20 bg-amber-400/10"
                />
                <StatCard
                    title="Resolved"
                    value={summary?.resolved_tickets || 0}
                    icon={CheckCircle}
                    color="text-emerald-400 border-emerald-400/20 bg-emerald-400/10"
                />
                <StatCard
                    title="SLA Breach Rate"
                    value={`${summary?.sla_breach_rate || 0}%`}
                    icon={AlertTriangle}
                    color="text-rose-400 border-rose-400/20 bg-rose-400/10"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Volume Over Time */}
                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                    <h3 className="text-lg font-semibold text-white mb-6">Activity Trend (Last 7 Days)</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={timeSeries}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="date" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Line type="monotone" dataKey="created_count" stroke="#38bdf8" name="Created" strokeWidth={3} dot={{ r: 4 }} />
                                <Line type="monotone" dataKey="resolved_count" stroke="#4ade80" name="Resolved" strokeWidth={3} dot={{ r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Status Distribution */}
                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                    <h3 className="text-lg font-semibold text-white mb-6">Status Distribution</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={statusData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="status" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none' }} />
                                <Bar dataKey="count" fill="#38bdf8" radius={[4, 4, 0, 0]}>
                                    {statusData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
