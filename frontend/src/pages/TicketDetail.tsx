import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Clock,
    User as UserIcon,
    MessageSquare,
    AlertTriangle,
    Send,
    CheckCircle2,
    MoreVertical
} from 'lucide-react';
import apiClient from '../api/client';
import { TicketStatus, TicketPriority, UserRole } from '../types';
import type { Ticket, Comment } from '../types';
import { useAuth } from '../context/AuthContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { translateStatus, translatePriority, translateCategory } from '../utils/translations';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const TicketDetail: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [ticket, setTicket] = useState<Ticket | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [ticketRes, commentsRes] = await Promise.all([
                    apiClient.get(`/tickets/${id}`),
                    apiClient.get(`/tickets/${id}/comments`)
                ]);
                setTicket(ticketRes.data);
                setComments(commentsRes.data);
            } catch (error) {
                console.error('Failed to fetch ticket data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setSubmitting(true);
        try {
            const response = await apiClient.post(`/tickets/${id}/comments`, { content: newComment });
            setComments([...comments, response.data]);
            setNewComment('');
        } catch (error) {
            console.error('Failed to add comment:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleStatusChange = async (newStatus: TicketStatus) => {
        try {
            const response = await apiClient.put(`/tickets/${id}/status`, { status: newStatus });
            setTicket(response.data);
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                <div className="w-12 h-12 border-4 border-slate-700 border-t-primary-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-medium">민원 데이터를 불러오는 중...</p>
            </div>
        );
    }

    if (!ticket) {
        return (
            <div className="text-center py-20">
                <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
                <p className="text-rose-500 font-bold text-lg">민원 정보를 찾을 수 없습니다.</p>
                <button
                    onClick={() => navigate('/tickets')}
                    className="mt-4 text-primary-400 hover:underline"
                >
                    목록으로 돌아가기
                </button>
            </div>
        );
    }

    const isAgentOrAdmin = user?.role === UserRole.AGENT || user?.role === UserRole.ADMIN;

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    목록으로 돌아가기
                </button>
                <div className="flex items-center gap-2">
                    {isAgentOrAdmin && ticket.status !== TicketStatus.DONE && (
                        <button
                            onClick={() => handleStatusChange(TicketStatus.DONE)}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-600/20 text-emerald-400 border border-emerald-600/30 rounded-lg hover:bg-emerald-600/30 transition-all font-medium"
                        >
                            <CheckCircle2 className="w-4 h-4" />
                            해결 완료로 표시
                        </button>
                    )}
                    <button className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-lg border border-slate-700">
                        <MoreVertical className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Main Content */}
                    <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden text-white shadow-sm">
                        <div className="p-8 border-b border-slate-700 bg-slate-900/30">
                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-primary-400 font-mono text-sm tracking-wider">민원 번호 #{ticket.id}</span>
                                <span className={cn(
                                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest",
                                    ticket.priority === TicketPriority.URGENT ? "bg-rose-500/20 text-rose-400 border border-rose-500/30" : "bg-slate-700 text-slate-400"
                                )}>
                                    {translatePriority(ticket.priority as TicketPriority)}
                                </span>
                            </div>
                            <h1 className="text-3xl font-bold">{ticket.title}</h1>
                            <div className="flex flex-wrap items-center gap-6 mt-6">
                                <div className="flex items-center gap-2 text-slate-400 text-sm">
                                    <UserIcon className="w-4 h-4" />
                                    <span>민원인: <span className="text-white font-medium">사용자 {ticket.requester_id}</span></span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-400 text-sm">
                                    <Clock className="w-4 h-4" />
                                    <span>신청일: <span className="text-white">{new Date(ticket.created_at).toLocaleString('ko-KR')}</span></span>
                                </div>
                            </div>
                        </div>
                        <div className="p-8">
                            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">민원 상세 내용</h3>
                            <div className="text-slate-300 leading-relaxed bg-slate-900/50 p-6 rounded-xl border border-slate-700/50 whitespace-pre-wrap">
                                {ticket.description}
                            </div>
                        </div>
                    </div>

                    {/* Comments */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 text-white">
                            <MessageSquare className="w-5 h-5 text-primary-400" />
                            <h2 className="text-lg font-bold">활동 로그</h2>
                            <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-slate-400 font-mono">
                                {comments.length}
                            </span>
                        </div>

                        <div className="space-y-4">
                            {comments.map((comment) => {
                                const authorRole = comment.author_id === 1 ? '관리자' : comment.author_id === 2 ? '상담원' : '사용자';
                                return (
                                    <div key={comment.id} className="bg-slate-800 rounded-xl border border-slate-700 p-6 flex gap-4">
                                        <div className="w-10 h-10 shrink-0 bg-slate-700 rounded-lg flex items-center justify-center border border-slate-600">
                                            <UserIcon className="w-5 h-5 text-slate-300" />
                                        </div>
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-bold text-white">{authorRole} {comment.author_id}</span>
                                                <span className="text-xs text-slate-500">{new Date(comment.created_at).toLocaleString('ko-KR')}</span>
                                            </div>
                                            <p className="text-slate-300 text-sm">{comment.content}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <form onSubmit={handleAddComment} className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6 space-y-4">
                            <textarea
                                placeholder="추가 문의사항이나 처리 의견을 입력하세요..."
                                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all placeholder:text-slate-600 resize-none text-white text-sm"
                                rows={3}
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                            />
                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all text-sm font-semibold shadow-lg shadow-primary-600/20 disabled:opacity-50"
                                >
                                    <Send className="w-4 h-4" />
                                    {submitting ? '게시 중...' : '의견 게시'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 text-white space-y-6">
                        <div>
                            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">상태</h3>
                            <div className="grid grid-cols-1 gap-2">
                                {isAgentOrAdmin ? (
                                    Object.values(TicketStatus).map((status) => (
                                        <button
                                            key={status}
                                            onClick={() => handleStatusChange(status as TicketStatus)}
                                            className={cn(
                                                "w-full px-4 py-2.5 rounded-xl text-sm font-medium border transition-all text-left",
                                                ticket.status === status
                                                    ? "bg-primary-500/10 border-primary-500 text-primary-400"
                                                    : "bg-slate-900 border-slate-700 text-slate-500 hover:border-slate-500"
                                            )}
                                        >
                                            {translateStatus(status as TicketStatus)}
                                        </button>
                                    ))
                                ) : (
                                    <div className="px-4 py-2 bg-primary-500/10 border border-primary-500/20 text-primary-400 rounded-xl text-sm font-bold flex justify-center uppercase tracking-widest">
                                        {translateStatus(ticket.status as TicketStatus)}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-700 space-y-4">
                            <div>
                                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">카테고리</span>
                                <span className="text-sm font-medium text-white">{translateCategory(ticket.category)}</span>
                            </div>
                            <div>
                                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">처리 기한</span>
                                <div className="flex items-center gap-2 text-sm font-medium text-rose-400">
                                    <AlertTriangle className="w-4 h-4" />
                                    <span>{new Date(ticket.sla_deadline).toLocaleString('ko-KR')}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TicketDetail;
