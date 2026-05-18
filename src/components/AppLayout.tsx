import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { 
  LayoutDashboard, 
  CheckSquare, 
  FolderKanban, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  CheckCircle,
  Sun,
  Moon,
  Shield
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const { profile, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/app', icon: LayoutDashboard },
    { name: 'Tugas Saya', path: '/app/tasks', icon: CheckSquare },
    { name: 'Proyek', path: '/app/projects', icon: FolderKanban },
    { name: 'Pengaturan', path: '/app/settings', icon: Settings },
  ];

  if (profile?.role === 'admin') {
    navItems.push({ name: 'Admin Panel', path: '/app/admin', icon: Shield });
  }

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden transition-colors duration-300">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-white shrink-0">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <CheckCircle className="text-white" size={20} />
          </div>
          <span className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">TaskMate</span>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "group flex items-center gap-3 px-5 py-4 rounded-2xl transition-all duration-300 font-bold",
                location.pathname === item.path 
                  ? "bg-blue-600 text-white shadow-xl shadow-blue-900/40 translate-x-1" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              )}
            >
              <item.icon size={20} className={cn(
                "transition-transform",
                location.pathname === item.path ? "scale-110" : "group-hover:scale-110"
              )} />
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-4 py-3 text-slate-400">
            <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center text-xs font-bold text-white uppercase">
              {profile?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 truncate">
              <p className="text-sm font-semibold text-white truncate">{profile?.name}</p>
              <p className="text-xs text-slate-500 capitalize">{profile?.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl h-20 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 shrink-0 transition-all duration-500 sticky top-0 z-30">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-3 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-colors"
            >
              <Menu size={24} />
            </button>
            
            <div className="hidden lg:flex items-center gap-3">
               <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
               <span className="text-slate-400 dark:text-slate-500 font-bold text-sm tracking-tight">
                 Semangat kerjanya, <span className="text-slate-900 dark:text-slate-50">{profile?.name?.split(' ')[0] || 'User'}</span>!
               </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Real-time Clock */}
            <div className="hidden py-2 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl md:flex items-center gap-2 group transition-all">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse transition-all"></div>
              <span className="font-sans font-black text-xs text-slate-600 dark:text-slate-400 tabular-nums tracking-widest uppercase">
                {currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
              </span>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all shadow-sm"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors bg-slate-50 dark:bg-slate-900 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 px-4 rounded-xl font-bold text-sm border border-slate-200 dark:border-slate-800 hover:border-red-100 dark:hover:border-red-900/40"
            >
              <span className="hidden sm:inline">Keluar</span>
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
          <Outlet />
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden text-white">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)}></div>
          <aside className="absolute inset-y-0 left-0 w-72 bg-slate-900 p-6 flex flex-col">
            <div className="flex justify-between items-center mb-10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                  <CheckCircle size={18} />
                </div>
                <span className="text-xl font-bold tracking-tight">TaskMate</span>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)} 
                className="w-10 h-10 flex items-center justify-center bg-white/10 rounded-xl text-slate-400 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>
            <nav className="flex-1 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-5 py-4 rounded-2xl transition-all font-bold",
                    location.pathname === item.path 
                      ? "bg-blue-600 text-white shadow-xl shadow-blue-900/40" 
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  )}
                >
                  <item.icon size={20} />
                  {item.name}
                </Link>
              ))}
            </nav>

            <div className="mt-auto p-4 bg-white/5 rounded-2xl flex items-center gap-3">
               <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-sm font-black">
                  {profile?.name?.charAt(0)}
               </div>
               <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{profile?.name}</p>
                  <p className="text-[10px] font-black uppercase text-blue-400 tracking-widest">{profile?.role}</p>
               </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
