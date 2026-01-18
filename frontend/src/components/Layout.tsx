import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Ticket,
    PlusCircle,
    LogOut,
    ChevronRight,
    User as UserIcon
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        if (window.confirm('정말 로그아웃 하시겠습니까?')) {
            logout();
            navigate('/login');
        }
    };

    const navItems = [
        { name: '대시보드', icon: LayoutDashboard, path: '/' },
        { name: '민원 목록', icon: Ticket, path: '/tickets' },
        { name: '민원 신청', icon: PlusCircle, path: '/tickets/new' },
    ];

    return (
        <div className="flex h-screen bg-slate-900 overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col">
                <div className="p-6">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center shadow-lg shadow-primary-500/20">
                            <Ticket className="text-white w-5 h-5" />
                        </div>
                        <span className="text-white font-bold text-xl tracking-tight">통합지원센터</span>
                    </div>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-1">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end
                            className={({ isActive }) => cn(
                                "flex items-center justify-between px-3 py-2 rounded-lg transition-all duration-200 group",
                                isActive
                                    ? "bg-primary-500/10 text-primary-400 border border-primary-500/20"
                                    : "text-slate-400 hover:bg-slate-700 hover:text-white"
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <item.icon className="w-5 h-5" />
                                <span className="font-medium">{item.name}</span>
                            </div>
                            <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 mt-auto border-t border-slate-700">
                    <div className="flex items-center gap-3 px-3 py-2 mb-4 bg-slate-900/50 rounded-xl border border-slate-700">
                        <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600">
                            <UserIcon className="text-slate-300 w-6 h-6" />
                        </div>
                        <div className="flex flex-col overflow-hidden">
                            <span className="text-sm font-semibold text-white truncate">{user?.full_name}</span>
                            <span className="text-xs text-slate-400 uppercase tracking-wider">{user?.role === 'admin' ? '관리자' : user?.role === 'agent' ? '상담원' : '사용자'}</span>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors group"
                    >
                        <LogOut className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        <span className="font-medium">로그아웃</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto relative">
                {/* Top Header Placeholder */}
                <header className="h-16 border-b border-slate-700 px-8 flex items-center justify-between bg-slate-800/50 backdrop-blur-sm sticky top-0 z-10">
                    <h2 className="text-slate-300 font-medium">개요</h2>
                    <div className="flex items-center gap-4 text-slate-400 text-sm">
                        <span>{new Date().toLocaleDateString('ko-KR')}</span>
                    </div>
                </header>

                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
