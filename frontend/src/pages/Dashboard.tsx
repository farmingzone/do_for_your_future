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
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

import { translateStatus } from '../utils/translations';

const COLORS = ['#38bdf8', '#fbbf24', '#f87171', '#4ade80'];

interface Summary {
    total_tickets: number;
    open_tickets: number;
    resolved_tickets: number;
    sla_breach_rate: number;
}

interface StatusMetric {
    status: string;
    count: number;
}

interface TimeSeriesMetric {
    date: string;
    created_count: number;
    resolved_count: number;
}

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ElementType; trend?: string; color: string }> = ({
    title, value, icon: Icon, trend, color
}) => (
    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-sm transition-transform hover:scale-[1.02]">
        <div className="flex items-center justify-between mb-4">
            <div className={cn("p-2 rounded-xl border", color)}>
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
    const [summary, setSummary] = useState<Summary | null>(null);
    const [statusData, setStatusData] = useState<StatusMetric[]>([]);
    const [timeSeries, setTimeSeries] = useState<TimeSeriesMetric[]>([]);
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
                setStatusData(statusRes.data.map((item: StatusMetric) => ({
                    ...item,
                    status: translateStatus(item.status)
                })));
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
            <div className="animate-pulse text-slate-500">데이터를 불러오는 중...</div>
        </div>
    );

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="전체 민원"
                    value={summary?.total_tickets || 0}
                    icon={TicketIcon}
                    color="text-primary-400 border-primary-400/20 bg-primary-400/10"
                />
                <StatCard
                    title="처리 중 민원"
                    value={summary?.open_tickets || 0}
                    icon={Clock}
                    color="text-amber-400 border-amber-400/20 bg-amber-400/10"
                />
                <StatCard
                    title="완료된 민원"
                    value={summary?.resolved_tickets || 0}
                    icon={CheckCircle}
                    color="text-emerald-400 border-emerald-400/20 bg-emerald-400/10"
                />
                <StatCard
                    title="SLA 위반율"
                    value={`${summary?.sla_breach_rate || 0}%`}
                    icon={AlertTriangle}
                    color="text-rose-400 border-rose-400/20 bg-rose-400/10"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Volume Over Time */}
                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                    <h3 className="text-lg font-semibold text-white mb-6">최근 7일 활동 트렌드</h3>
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
                                <Line type="monotone" dataKey="created_count" stroke="#38bdf8" name="생성됨" strokeWidth={3} dot={{ r: 4 }} />
                                <Line type="monotone" dataKey="resolved_count" stroke="#4ade80" name="해결됨" strokeWidth={3} dot={{ r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Status Distribution */}
                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                    <h3 className="text-lg font-semibold text-white mb-6">상태별 민원 분포</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={statusData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="status" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none' }} labelStyle={{ color: '#fff' }} />
                                <Bar dataKey="count" name="민원 수" fill="#38bdf8" radius={[4, 4, 0, 0]}>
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
