
import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { Role, Notification } from '../types';
import { 
  LogOut, LayoutDashboard, Users, UserPlus, 
  IndianRupee, FileText, Menu, X, Sun, Moon, Briefcase, Bell, Clock, Trash2, Check, ShoppingBag, AlertCircle, Zap, ChevronRight
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { currentUser, logout, theme, toggleTheme, notifications, markNotificationRead, clearNotifications } = useStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [activeToast, setActiveToast] = useState<Notification | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Auto-Toast fresh notifications
  useEffect(() => {
    const unread = notifications.filter(n => n.userId === currentUser?.id && !n.isRead);
    if (unread.length > 0) {
      const newest = unread[0];
      const isFresh = (new Date().getTime() - new Date(newest.createdAt).getTime()) < 6000;
      if (isFresh) {
        setActiveToast(newest);
        const timer = setTimeout(() => setActiveToast(null), 6000);
        return () => clearTimeout(timer);
      }
    }
  }, [notifications, currentUser?.id]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!currentUser) return <>{children}</>;

  const userNotifs = notifications.filter(n => n.userId === currentUser.id);
  const unreadCount = userNotifs.filter(n => !n.isRead).length;

  const getToastStyle = (type: string) => {
    switch (type) {
      case 'lead': return 'bg-blue-600';
      case 'payment': return 'bg-emerald-600';
      default: return 'bg-indigo-600';
    }
  };

  const NavItem = ({ icon: Icon, label, active = false }: { icon: any, label: string, active?: boolean }) => (
    <button className={`flex items-center w-full px-4 py-3 text-sm font-medium transition-colors rounded-xl mb-1
      ${active 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 dark:shadow-none' 
        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
      }`}>
      <Icon className="w-5 h-5 mr-3" />
      {label}
    </button>
  );

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden transition-colors duration-300">
      
      {/* Real-time Side Alert (Toast) */}
      {activeToast && (
        <div className={`fixed top-6 right-6 z-[200] max-w-sm w-full bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border-l-4 p-5 animate-slideLeft ${
            activeToast.type === 'lead' ? 'border-blue-500' : activeToast.type === 'payment' ? 'border-emerald-500' : 'border-indigo-500'
        }`}>
          <div className="flex gap-4">
             <div className={`p-3 rounded-2xl h-fit text-white ${getToastStyle(activeToast.type)}`}>
                <Zap className="w-5 h-5 fill-current" />
             </div>
             <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                   <h4 className="text-xs font-black uppercase tracking-tight text-gray-900 dark:text-white truncate">{activeToast.title}</h4>
                   <button onClick={() => setActiveToast(null)}><X className="w-3.5 h-3.5 text-gray-400" /></button>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium mt-1 leading-relaxed line-clamp-2">{activeToast.message}</p>
                <button 
                  onClick={() => { markNotificationRead(activeToast.id); setActiveToast(null); }}
                  className="mt-3 text-[9px] font-black text-indigo-600 dark:text-indigo-400 flex items-center gap-1 uppercase tracking-widest"
                >
                  Dismiss Update <ChevronRight className="w-3 h-3" />
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Sidebar Backdrop */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black">T</div>
             <span className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tighter">True Vision</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-500"><X className="w-6 h-6" /></button>
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100%-8rem)] no-scrollbar">
          <div className="px-4 py-2 text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-2">
            {currentUser.role} Protocol
          </div>
          
          <NavItem icon={LayoutDashboard} label="Dashboard" active />
          {currentUser.role === Role.ADMIN && (
            <>
              <NavItem icon={Users} label="Global Partners" />
              <NavItem icon={IndianRupee} label="Financials" />
              <NavItem icon={FileText} label="Certifications" />
            </>
          )}
          {currentUser.role === Role.SALES && (
            <>
              <NavItem icon={Briefcase} label="Referral Pool" />
              <NavItem icon={ShoppingBag} label="Catalog Hub" />
            </>
          )}
          {currentUser.role === Role.USER && (
            <>
              <NavItem icon={UserPlus} label="Earnings Lab" />
              <NavItem icon={IndianRupee} label="My Wallet" />
            </>
          )}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
          <button 
            onClick={logout}
            className="flex items-center w-full px-4 py-3 text-[10px] font-black uppercase tracking-widest text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5 mr-3" /> De-authorize
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between h-16 px-8 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 transition-colors">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-1 text-gray-500 hover:text-indigo-600 transition-colors">
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex items-center ml-auto space-x-4">
            <button 
              onClick={toggleTheme}
              className="p-3 bg-gray-50 dark:bg-gray-700 text-gray-400 hover:text-indigo-600 rounded-2xl border border-gray-100 dark:border-gray-600 transition-all active:scale-90"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notification Hub */}
            <div className="relative" ref={notifRef}>
                <button 
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className="p-3 bg-gray-50 dark:bg-gray-700 text-gray-400 hover:text-indigo-600 rounded-2xl relative border border-gray-100 dark:border-gray-600 transition-all active:scale-90"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[9px] font-black flex items-center justify-center rounded-lg ring-4 ring-white dark:ring-gray-800 shadow-lg">
                          {unreadCount}
                      </span>
                  )}
                </button>

                {isNotifOpen && (
                    <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-gray-700 z-[100] overflow-hidden animate-slideDown">
                        <div className="p-6 border-b border-gray-50 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-900 dark:text-white">Alert Intelligence</h3>
                            <button onClick={clearNotifications} className="p-2.5 bg-white dark:bg-gray-700 text-gray-400 hover:text-rose-500 rounded-xl border dark:border-gray-600 shadow-sm transition-all">
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                        <div className="max-h-96 overflow-y-auto scrollbar-thin">
                            {userNotifs.length > 0 ? userNotifs.map(notif => (
                                <div 
                                  key={notif.id} 
                                  className={`p-6 border-b border-gray-50 dark:border-gray-700 hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-all relative cursor-pointer
                                    ${!notif.isRead ? 'bg-indigo-50/10 dark:bg-indigo-900/5' : ''}
                                  `}
                                  onClick={() => markNotificationRead(notif.id)}
                                >
                                    <div className="flex gap-4">
                                        <div className={`p-3 rounded-2xl h-fit ${
                                            notif.type === 'lead' ? 'bg-blue-50 text-blue-600' : 
                                            notif.type === 'payment' ? 'bg-emerald-50 text-emerald-600' : 
                                            'bg-indigo-50 text-indigo-600'
                                        }`}>
                                            <Zap className="w-4 h-4 fill-current" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-1">
                                                <h4 className={`text-xs font-black uppercase tracking-tight truncate ${notif.isRead ? 'text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                                                    {notif.title}
                                                </h4>
                                                <span className="text-[8px] font-mono font-bold text-gray-400 shrink-0 ml-2">
                                                    {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium leading-relaxed line-clamp-2">{notif.message}</p>
                                        </div>
                                    </div>
                                    {!notif.isRead && (
                                        <div className="absolute top-6 left-2 w-1.5 h-1.5 bg-indigo-600 rounded-full shadow-[0_0_8px_rgba(79,70,229,0.5)]" />
                                    )}
                                </div>
                            )) : (
                                <div className="py-20 text-center opacity-30 flex flex-col items-center gap-4">
                                    <Bell className="w-12 h-12 text-gray-300" />
                                    <p className="text-[10px] font-black uppercase tracking-[0.4em]">Queue Clear</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center space-x-4 pl-4 border-l border-gray-100 dark:border-gray-700">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-tighter leading-none mb-1">{currentUser.name}</div>
                <div className="text-[9px] text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-widest">{currentUser.role}</div>
              </div>
              <img 
                src={currentUser.avatar || `https://ui-avatars.com/api/?name=${currentUser.name}&background=4f46e5&color=fff`} 
                alt="Identity" 
                className="w-10 h-10 rounded-2xl ring-4 ring-indigo-50 dark:ring-indigo-900/30 object-cover shadow-sm transition-transform hover:scale-110"
              />
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 dark:bg-gray-900 p-8 scroll-smooth transition-colors duration-200">
          {children}
        </main>
      </div>
    </div>
  );
};
