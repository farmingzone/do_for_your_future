import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Search,
    Filter,
    MoreHorizontal,
    Clock,
    AlertCircle,
    CheckCircle2,
    CircleDashed,
    ExternalLink
} from 'lucide-react';
import apiClient from '../api/client';
import { TicketStatus, TicketPriority } from '../types';
import type { Ticket } from '../types';
import { translateStatus, translatePriority, translateCategory } from '../utils/translations';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const statusConfig = {
    [TicketStatus.NEW]: { color: 'text-blue-400 bg-blue-400/10 border-blue-400/20', icon: CircleDashed },
    [TicketStatus.IN_PROGRESS]: { color: 'text-amber-400 bg-amber-400/10 border-amber-400/20', icon: Clock },
    [TicketStatus.HOLD]: { color: 'text-slate-400 bg-slate-400/10 border-slate-400/20', icon: AlertCircle },
    [TicketStatus.DONE]: { color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20', icon: CheckCircle2 },
};

// 로컬 translateStatus 및 translatePriority 제거 (임포트한 것 사용)

const Tickets: React.FC = () => {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchTickets = async () => {
            try {
                const response = await apiClient.get('/tickets');
                setTickets(response.data);
            } catch (error) {
                console.error('Failed to fetch tickets:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchTickets();
    }, []);

    const filteredTickets = tickets.filter(t =>
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return <div className="p-8 text-center text-slate-500">티켓 데이터를 불러오는 중...</div>;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">민원 목록</h1>
                    <p className="text-slate-400 text-sm mt-1">신청하신 민원의 처리 현황을 확인하세요</p>
                </div>
                <Link
                    to="/tickets/new"
                    className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all font-medium shadow-lg shadow-primary-600/20"
                >
                    새 민원 신청
                </Link>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="제목 또는 카테고리로 검색..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <button className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 text-slate-300 rounded-xl hover:bg-slate-700 transition-all">
                    <Filter className="w-4 h-4" />
                    필터
                </button>
            </div>

            <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-900/50 border-b border-slate-700">
                                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">ID</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">민원 내용</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">상태</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">우선순위</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">유형</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">등록일</th>
                                <th className="px-6 py-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {filteredTickets.map((ticket) => {
                                const status = statusConfig[ticket.status as TicketStatus] || statusConfig[TicketStatus.NEW];
                                return (
                                    <tr key={ticket.id} className="hover:bg-slate-700/30 transition-colors group">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-500">#{ticket.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <Link to={`/tickets/${ticket.id}`} className="text-sm font-semibold text-white hover:text-primary-400 transition-colors flex items-center gap-1">
                                                    {ticket.title}
                                                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </Link>
                                                <span className="text-xs text-slate-500 mt-1 truncate max-w-[200px]">{ticket.description}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border", status.color)}>
                                                <status.icon className="w-3.5 h-3.5" />
                                                {translateStatus(ticket.status as TicketStatus)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={cn(
                                                "text-xs font-medium uppercase tracking-wider",
                                                ticket.priority === TicketPriority.URGENT ? "text-rose-400" :
                                                    ticket.priority === TicketPriority.HIGH ? "text-orange-400" :
                                                        ticket.priority === TicketPriority.MEDIUM ? "text-amber-400" : "text-slate-400"
                                            )}>
                                                {translatePriority(ticket.priority as TicketPriority)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 bg-slate-900 rounded text-xs text-slate-300 border border-slate-700">
                                                {translateCategory(ticket.category)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                                            {new Date(ticket.created_at).toLocaleDateString('ko-KR')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <button className="text-slate-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-600">
                                                <MoreHorizontal className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Tickets;
