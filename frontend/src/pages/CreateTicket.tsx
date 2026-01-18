import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Send,
    ArrowLeft,
    AlertCircle,
    ChevronDown
} from 'lucide-react';
import apiClient from '../api/client';
import { TicketPriority } from '../types';
import { translatePriority } from '../utils/translations';

const CreateTicket: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        priority: TicketPriority.MEDIUM
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await apiClient.post('/tickets', formData);
            navigate('/tickets');
        } catch (err: unknown) {
            const errorData = err as { response?: { data?: { detail?: string } } };
            const message = errorData.response?.data?.detail || '티켓 생성에 실패했습니다. 다시 시도해 주세요.';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto animate-in slide-in-from-bottom-4 duration-500 px-4 py-6">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                목록으로 돌아가기
            </button>

            <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl overflow-hidden text-white mb-10">
                <div className="p-8 border-b border-slate-700 bg-slate-900/50">
                    <h1 className="text-2xl font-bold">새 민원 신청</h1>
                    <p className="text-slate-400 mt-1">지원센터에 요청하실 민원 내용을 상세히 입력해 주세요</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {error && (
                        <div className="bg-rose-500/10 border border-rose-500/50 text-rose-500 p-4 rounded-xl flex gap-3 animate-in shake duration-500">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            <p className="text-sm font-medium">{error}</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-300 mb-2">제목</label>
                            <input
                                type="text"
                                required
                                placeholder="예: 졸업 증명서 발급 요청"
                                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all placeholder:text-slate-600 font-medium"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-slate-300 mb-2">카테고리</label>
                                <div className="relative">
                                    <select
                                        required
                                        className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all font-medium appearance-none pr-10"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    >
                                        <option value="" className="bg-slate-900">유형 선택</option>
                                        <option value="Academic" className="bg-slate-900">학사지원</option>
                                        <option value="Certificate" className="bg-slate-900">증명발급</option>
                                        <option value="Records" className="bg-slate-900">기록물열람</option>
                                        <option value="Asset" className="bg-slate-900">자산매각</option>
                                        <option value="Other" className="bg-slate-900">기타문의</option>
                                    </select>
                                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-300 mb-2">우선순위</label>
                                <div className="relative">
                                    <select
                                        className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all font-medium appearance-none pr-10"
                                        value={formData.priority}
                                        onChange={(e) => setFormData({ ...formData, priority: e.target.value as TicketPriority })}
                                    >
                                        {Object.values(TicketPriority).map((p) => (
                                            <option key={p} value={p} className="bg-slate-900">
                                                {translatePriority(p)}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-300 mb-2">상세 내용</label>
                            <textarea
                                required
                                rows={6}
                                placeholder="이슈에 대해 자세히 설명해 주세요..."
                                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all placeholder:text-slate-600 resize-none font-medium leading-relaxed"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-700 flex justify-end">
                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all font-bold shadow-xl shadow-primary-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    제출 중...
                                </>
                            ) : (
                                <>
                                    <Send className="w-4 h-4" />
                                    민원 신청하기
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateTicket;
