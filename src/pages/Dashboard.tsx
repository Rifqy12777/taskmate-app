import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { Task, Project } from '../types';
import { 
  CheckSquare, 
  Clock, 
  FolderKanban, 
  AlertCircle,
  TrendingUp,
  ArrowRight,
  Activity,
  Calendar as CalendarIcon,
  Zap,
  Target,
  Shield,
  Users,
  Megaphone,
  X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import FocusTimer from '../components/FocusTimer';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip 
} from 'recharts';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const { theme } = useTheme();
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    upcomingDeadlines: [] as Task[],
    activeProjects: 0,
    statusDistribution: [] as any[],
    weeklyProgress: [] as any[],
    recentActivity: [] as any[],
    projects: [] as Project[],
    tasks: [] as Task[],
    categoryDistribution: [] as any[],
    adminStats: null as { totalUsers: number, systemProjects: number } | null,
    productivityScore: 0,
    taskEfficiency: 0
  });
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isFocusTimerOpen, setIsFocusTimerOpen] = useState(false);
  const [activeAnnouncement, setActiveAnnouncement] = useState<any>(null);

  useEffect(() => {
    const fetchAnnouncement = async () => {
      const { data } = await supabase
        .from('announcements')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      
      if (data) setActiveAnnouncement(data);
    };

    fetchAnnouncement();
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      setFetchError(null);
      try {
        // Fetch all tasks for user
        const { data: tasks, error: tasksError } = await supabase
          .from('tasks')
          .select('*, project:projects(title)')
          .eq('assigned_to', user?.id);

        if (tasksError) throw tasksError;

        // Fetch projects list
        const { data: projects, error: projectsListError } = await supabase
          .from('projects')
          .select('*')
          .eq('created_by', user?.id);

        if (projectsListError) throw projectsListError;

        // Fetch total projects count (already fetched above via select('*' head:true), but we need the data now)
        const projectsCount = projects?.length || 0;

        // Admin only stats
        let totalUsersCount = 0;
        let systemProjectsCount = 0;
        
        if (profile?.role === 'admin') {
          const { count: usersCount } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true });
          
          totalUsersCount = usersCount || 0;
          systemProjectsCount = projectsCount || 0;
        }

        if (tasks) {
          const completed = tasks.filter(t => t.status === 'done').length;
          const progress = tasks.filter(t => t.status === 'progress').length;
          const todo = tasks.filter(t => t.status === 'todo').length;

          const upcoming = tasks
            .filter(t => t.status !== 'done' && new Date(t.deadline) >= new Date())
            .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
            .slice(0, 4);

          // Prepare Chart Data
          const distribution = [
            { name: 'To Do', value: todo, color: '#94a3b8' },
            { name: 'Progress', value: progress, color: '#3b82f6' },
            { name: 'Done', value: completed, color: '#10b981' },
          ].filter(item => item.value > 0);

          // Real weekly progress based on created_at
          const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
          const weeklyData = days.map(day => ({ name: day, tasks: 0 }));
          
          tasks.forEach(task => {
            const date = new Date(task.created_at);
            const dayIndex = date.getDay();
            weeklyData[dayIndex].tasks += 1;
          });

          // Recent Activity (recently created/updated tasks)
          const activity = [...tasks]
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            .slice(0, 5);

          // Category distribution
          const categories: Record<string, number> = {};
          projects?.forEach(p => {
            const cat = p.category || 'Lainnya';
            categories[cat] = (categories[cat] || 0) + 1;
          });
          const catData = Object.entries(categories).map(([name, value]) => ({ name, value }));

          setStats({
            totalTasks: tasks.length,
            completedTasks: completed,
            upcomingDeadlines: upcoming,
            activeProjects: projectsCount || 0,
            statusDistribution: distribution,
            weeklyProgress: weeklyData,
            recentActivity: activity,
            projects: projects || [],
            tasks: tasks || [],
            categoryDistribution: catData,
            adminStats: profile?.role === 'admin' ? {
              totalUsers: totalUsersCount,
              systemProjects: systemProjectsCount
            } : null,
            productivityScore: Math.round((completed / (tasks.length || 1)) * 100),
            taskEfficiency: Math.round((completed / (tasks.length || 1)) * 85)
          });
        }
      } catch (err: any) {
        console.error('Error loading dashboard stats:', err);
        setFetchError(err.message || 'Gagal memuat statistik. Cek koneksi internet Anda.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user, profile]);

  if (loading) return (
    <div className="flex animate-pulse flex-col space-y-8">
      <div className="h-40 bg-slate-200 dark:bg-slate-800 rounded-3xl w-full"></div>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
      </div>
    </div>
  );

  const progressPercentage = stats.totalTasks > 0 
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100) 
    : 0;

  return (
    <div className="space-y-8 pb-10">
      <AnimatePresence>
        {activeAnnouncement && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn(
              "relative p-5 rounded-[2.5rem] border shadow-2xl flex flex-col md:flex-row items-center gap-6 overflow-hidden",
              activeAnnouncement.type === 'info' ? "bg-blue-600 border-blue-500 text-white shadow-blue-500/10" :
              activeAnnouncement.type === 'warning' ? "bg-amber-500 border-amber-400 text-white shadow-amber-500/10" :
              "bg-emerald-600 border-emerald-500 text-white shadow-emerald-500/10"
            )}
          >
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center shrink-0 backdrop-blur-md">
              <Megaphone size={24} className="animate-bounce" />
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                <span className="text-[10px] font-black uppercase tracking-widest bg-black/20 px-2 py-0.5 rounded-full">Global Announcement</span>
                <span className="text-[10px] font-bold opacity-60">• {formatDate(activeAnnouncement.created_at)}</span>
              </div>
              <p className="text-sm font-black leading-relaxed tracking-tight">
                {activeAnnouncement.message}
              </p>
            </div>

            <button 
              onClick={() => setActiveAnnouncement(null)}
              className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-xl transition-colors"
            >
              <X size={18} />
            </button>
            
            {/* Decorative background elements */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-black/5 rounded-full blur-2xl pointer-events-none" />
          </motion.div>
        )}
      </AnimatePresence>

      <header>
        <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight transition-colors">Halo, {profile?.name?.split(' ')[0] || 'Teman'}! 👋</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium transition-colors">Ini ringkasan produktivitas pribadi Anda hari ini.</p>
      </header>

      {fetchError && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/30 p-6 rounded-[2.5rem] flex items-center gap-4 text-rose-600 dark:text-rose-400">
          <AlertCircle size={24} className="shrink-0" />
          <div className="flex-1">
            <p className="font-bold">Error Memuat Dashboard</p>
            <p className="text-sm opacity-90">{fetchError}</p>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="bg-rose-600 text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-rose-700 transition-colors shadow-sm"
          >
            Refresh Halaman
          </button>
        </div>
      )}

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-[120px]">
        
        {/* Main Progress Card (Tall) */}
        <div className="md:col-span-2 row-span-2 bg-gradient-to-br from-blue-700 to-blue-600 p-8 rounded-[2.5rem] shadow-xl shadow-blue-200/50 dark:shadow-blue-900/40 text-white relative overflow-hidden group transition-all">
          <div className="relative z-10 h-full flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Progress Keseluruhan</h2>
              <p className="text-blue-100/80 text-sm">Anda telah menyelesaikan {stats.completedTasks} dari {stats.totalTasks} tugas.</p>
            </div>
            
            <div className="space-y-6">
              <div className="flex items-end justify-between">
                <span className="text-6xl font-black">{progressPercentage}%</span>
                <div className="text-right">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">Status</p>
                  <p className="text-lg font-bold">{progressPercentage >= 80 ? 'Luar Biasa!' : progressPercentage >= 50 ? 'Bagus!' : 'Terus Semangat!'}</p>
                </div>
              </div>
              <div className="w-full h-4 bg-white/20 rounded-full overflow-hidden backdrop-blur-md border border-white/10">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ duration: 1.5, ease: "circOut" }}
                  className="h-full bg-white shadow-[0_0_20px_rgba(255,255,255,0.5)] rounded-full"
                />
              </div>
            </div>
          </div>
          
          <Target className="absolute top-8 right-8 text-white/10 w-40 h-40 -mr-10 -mt-10 group-hover:scale-110 transition-transform duration-700" />
        </div>

        {/* Info Cards */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:shadow-md dark:hover:shadow-blue-900/10 transition-all">
          <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center">
            <CheckSquare size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Selesai</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{stats.completedTasks}</p>
          </div>
        </div>

        <button 
          onClick={() => setIsFocusTimerOpen(true)}
          className={cn(
            "bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:shadow-xl hover:scale-105 transition-all text-left group",
            "md:col-span-1"
          )}
        >
          <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
            <Zap size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Focus Mode</p>
            <p className="text-lg font-black text-slate-900 dark:text-white">Pomodoro Timer</p>
          </div>
        </button>

        {/* Admin Stats Section */}
        {profile?.role === 'admin' && (
          <div className="md:col-span-2 row-span-1 bg-slate-900 dark:bg-blue-900/20 p-6 rounded-[2rem] flex items-center justify-around text-white relative overflow-hidden transition-colors border border-transparent dark:border-blue-900/30">
            <div className="relative z-10 text-center">
              <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em] mb-1">Total Users</p>
              <p className="text-3xl font-black text-blue-400">{(stats as any).adminStats?.totalUsers || 0}</p>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div className="relative z-10 text-center">
              <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em] mb-1">Total Projects</p>
              <p className="text-3xl font-black text-emerald-400">{(stats as any).adminStats?.systemProjects || 0}</p>
            </div>
            <Shield className="absolute right-4 top-1/2 -translate-y-1/2 text-white/5 w-20 h-20" />
          </div>
        )}

        <div className={cn(
          "bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between hover:shadow-md dark:hover:shadow-blue-900/10 transition-all",
          "md:col-span-1"
        )}>
           <div>
            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Skor Saya</p>
            <p className="text-2xl font-black text-blue-600 dark:text-blue-400 transition-colors">{stats.productivityScore}</p>
          </div>
          <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center">
            <TrendingUp size={28} />
          </div>
        </div>

        <div className={cn(
          "bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between hover:shadow-md dark:hover:shadow-blue-900/10 transition-all",
          "md:col-span-1"
        )}>
           <div>
            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Upcoming</p>
            <p className="text-2xl font-black text-rose-500">{stats.upcomingDeadlines.length}</p>
          </div>
          <div className="w-14 h-14 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center justify-center">
            <Clock size={28} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Analytics Section */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm col-span-1 xl:col-span-2 transition-colors">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-2">
            <TrendingUp size={20} className="text-blue-600 dark:text-blue-400" /> Analitik Tugas Seminggu
          </h2>
          
          <div className="h-[300px] w-full min-w-0 overflow-hidden">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart data={stats.weeklyProgress}>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: theme === 'dark' ? '#64748b' : '#94a3b8', fontSize: 12, fontWeight: 600 }}
                  dy={10}
                />
                <RechartsTooltip 
                  cursor={{ fill: theme === 'dark' ? '#1e293b' : '#f8fafc', radius: 10 }}
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)',
                    backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
                    color: theme === 'dark' ? '#f8fafc' : '#0f172a'
                  }}
                  itemStyle={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}
                />
                <Bar 
                  dataKey="tasks" 
                  fill="#3b82f6" 
                  radius={[10, 10, 10, 10]} 
                  barSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-8">Status Tugas</h2>
          <div className="h-[200px] w-full min-w-0 relative">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <PieChart>
                <Pie
                  data={stats.statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {stats.statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} cornerRadius={10} />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-slate-900 dark:text-white transition-colors">{stats.totalTasks}</span>
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase transition-colors">Tugas</span>
            </div>
          </div>
          
          <div className="mt-8 space-y-3">
             {stats.statusDistribution.map((item, i) => (
               <div key={i} className="flex items-center justify-between">
                 <div className="flex items-center gap-2">
                   <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                   <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">{item.name}</span>
                 </div>
                 <span className="text-sm font-bold text-slate-900 dark:text-white">{item.value}</span>
               </div>
             ))}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-2">
            <FolderKanban size={20} className="text-emerald-500" /> Kategori Proyek
          </h2>
          <div className="h-[200px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart data={stats.categoryDistribution} layout="vertical">
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  width={80}
                  tick={{ fill: theme === 'dark' ? '#64748b' : '#94a3b8', fontSize: 10, fontWeight: 700 }}
                />
                <RechartsTooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    backgroundColor: theme === 'dark' ? '#1e293b' : '#000000',
                    color: '#ffffff'
                  }}
                />
                <Bar 
                  dataKey="value" 
                  fill="#10b981" 
                  radius={[0, 10, 10, 0]} 
                  barSize={12}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 flex items-center justify-center gap-2">
            <p className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">Tersebar di {stats.categoryDistribution.length} kategori</p>
          </div>
        </div>

        {/* Upcoming List & Feed */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Deadline Mendatang</h2>
            <Link to="/app/tasks" className="text-blue-600 dark:text-blue-400 text-sm font-bold hover:underline">Semua</Link>
          </div>

          <div className="space-y-4">
            {stats.upcomingDeadlines.length > 0 ? (
              stats.upcomingDeadlines.map((task) => (
                <div key={task.id} className="p-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl flex flex-col gap-3 group hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-[0_2px_10px_-3px_rgba(0,0,0,0.07)] dark:shadow-none">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-sm leading-snug line-clamp-2 text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{task.title}</h4>
                    <span className={cn(
                      "text-[10px] px-2 py-1 rounded-full font-black uppercase",
                      task.priority === 'high' ? "bg-rose-500 text-white" : 
                      task.priority === 'medium' ? "bg-amber-500 text-white" : "bg-blue-500 text-white"
                    )}>
                      {task.priority || 'Medium'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-[10px] font-bold">
                       <CalendarIcon size={12} /> {formatDate(task.deadline)}
                    </div>
                    <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 text-[10px] font-bold truncate max-w-[100px]">
                      <FolderKanban size={10} /> {(task as any).project?.title}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 opacity-30 text-slate-400 dark:text-slate-500">
                <CheckSquare className="mx-auto mb-2" size={32} />
                <p className="text-sm">Tidak ada deadline dekat</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm col-span-1 xl:col-span-2 transition-colors">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <Activity size={24} className="text-blue-500" /> Aktivitas Terbaru
            </h2>
            <Link to="/app/tasks" className="text-blue-600 dark:text-blue-400 text-sm font-bold flex items-center gap-1 hover:underline">
              Lihat Semua <ArrowRight size={14} />
            </Link>
          </div>
          
          <div className="space-y-6">
            {stats.recentActivity.length > 0 ? (
              stats.recentActivity.map((activity, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={activity.id} 
                  className="flex items-start gap-4 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all border border-transparent hover:border-slate-100 dark:hover:border-slate-800"
                >
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm",
                    activity.status === 'done' ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600" :
                    activity.status === 'progress' ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600" :
                    "bg-slate-100 dark:bg-slate-800 text-slate-500"
                  )}>
                    <CheckSquare size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      Tugas <span className="text-blue-600 dark:text-blue-400">"{activity.title}"</span> ditambahkan ke project
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 flex items-center gap-1">
                        <FolderKanban size={10} /> {activity.project?.title}
                      </span>
                      <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 flex items-center gap-1">
                        <CalendarIcon size={10} /> {formatDate(activity.created_at)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-10 opacity-30 italic">Belum ada aktivitas baru.</div>
            )}
          </div>
        </div>

        {/* Daily Goals / Fast Tasks */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
           <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Fokus Hari Ini</h2>
              <div className="p-2 bg-amber-100 dark:bg-amber-900/30 text-amber-600 rounded-lg">
                <Target size={16} />
              </div>
           </div>
           
           <div className="space-y-4">
              {[
                { text: 'Cek deadline terdekat', icon: '🕒' },
                { text: 'Update progress project', icon: '🚀' }
              ].map((goal, i) => (
                <div key={i} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center gap-3 group transition-all cursor-pointer hover:bg-white dark:hover:bg-slate-800">
                  <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center text-sm shadow-sm group-hover:scale-110 transition-transform">
                    {goal.icon}
                  </div>
                  <span className="text-sm font-bold text-slate-600 dark:text-slate-400 group-hover:text-blue-600 transition-colors">{goal.text}</span>
                </div>
              ))}
           </div>

           <div className="mt-8 p-6 bg-slate-900 dark:bg-blue-600 rounded-[2rem] text-white shadow-xl shadow-blue-500/10 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-blue-100">Task Efficiency</span>
                <span className="text-xl font-black">{stats.taskEfficiency}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${stats.taskEfficiency}%` }}
                  className="h-full bg-blue-400 dark:bg-white"
                />
              </div>
           </div>
        </div>

      </div>

      <FocusTimer 
        isOpen={isFocusTimerOpen} 
        onClose={() => setIsFocusTimerOpen(false)} 
      />
    </div>
  );
}

// Removed custom Users component to avoid conflict with lucide-react import
