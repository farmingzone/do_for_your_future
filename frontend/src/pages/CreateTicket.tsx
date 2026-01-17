import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Send,
    ArrowLeft,
    AlertCircle
} from 'lucide-react';
import apiClient from '../api/client';
import { TicketPriority } from '../types';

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
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to create ticket. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to list
            </button>

            <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-xl overflow-hidden text-white">
                <div className="p-8 border-b border-slate-700 bg-slate-900/50">
                    <h1 className="text-2xl font-bold">Create New Ticket</h1>
                    <p className="text-slate-400 mt-1">Submit a new support request to our team</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {error && (
                        <div className="bg-rose-500/10 border border-rose-500/50 text-rose-500 p-4 rounded-xl flex gap-3">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            <p className="text-sm">{error}</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Title</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g., Cannot access the VPN"
                                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all placeholder:text-slate-600"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1.5">Category</label>
                                <select
                                    required
                                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                >
                                    <option value="">Select category</option>
                                    <option value="Network">Network</option>
                                    <option value="Hardware">Hardware</option>
                                    <option value="Software">Software</option>
                                    <option value="Permission">Permission</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1.5">Priority</label>
                                <select
                                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as TicketPriority })}
                                >
                                    <option value={TicketPriority.LOW}>Low</option>
                                    <option value={TicketPriority.MEDIUM}>Medium</option>
                                    <option value={TicketPriority.HIGH}>High</option>
                                    <option value={TicketPriority.URGENT}>Urgent</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
                            <textarea
                                required
                                rows={5}
                                placeholder="Describe your issue in detail..."
                                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all placeholder:text-slate-600 resize-none"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-700 flex justify-end">
                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all font-semibold shadow-lg shadow-primary-600/20 disabled:opacity-50"
                        >
                            <Send className="w-4 h-4" />
                            {loading ? 'Submitting...' : 'Submit Ticket'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateTicket;
