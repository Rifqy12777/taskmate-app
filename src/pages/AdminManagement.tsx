import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { UserProfile, UserRole } from '../types';
import { 
  Users, 
  Shield, 
  ShieldCheck, 
  Search, 
  Activity,
  FolderKanban,
  CheckCircle,
  Loader2,
  TrendingUp,
  Mail,
  Calendar,
  Zap,
  MoreVertical,
  AlertCircle,
  Megaphone,
  Plus,
  Trash2,
  Power
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn, formatDate } from '../lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function AdminManagement() {
  const { profile } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    growthData: [] as any[],
    roleDistribution: [] as any[]
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [newAnnouncement, setNewAnnouncement] = useState({ message: '', type: 'info' });
  const [isSubmittingAnnouncement, setIsSubmittingAnnouncement] = useState(false);

  useEffect(() => {
    fetchData();
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    const { data } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setAnnouncements(data);
  };

  const createAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnouncement.message || !profile) return;

    setIsSubmittingAnnouncement(true);
    try {
      const { error } = await supabase
        .from('announcements')
        .insert([{
          message: newAnnouncement.message,
          type: newAnnouncement.type,
          created_by: profile.id
        }]);

      if (error) throw error;
      setNewAnnouncement({ message: '', type: 'info' });
      fetchAnnouncements();
    } catch (err) {
      console.error('Error creating announcement:', err);
    } finally {
      setIsSubmittingAnnouncement(false);
    }
  };

  const toggleAnnouncement = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('announcements')
        .update({ is_active: !currentStatus })
        .eq('id', id);
      if (error) throw error;
      fetchAnnouncements();
    } catch (err) {
      console.error('Error toggling announcement:', err);
    }
  };

  const deleteAnnouncement = async (id: string) => {
    if (!confirm('Hapus pengumuman ini?')) return;
    try {
      const { error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', id);
      if (error) throw error;
      fetchAnnouncements();
    } catch (err) {
      console.error('Error deleting announcement:', err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, projectsRes, tasksRes] = await Promise.all([
        supabase.from('users').select('*').order('created_at', { ascending: false }),
        supabase.from('projects').select('id', { count: 'exact', head: true }),
        supabase.from('tasks').select('id, status, created_at')
      ]);

      if (usersRes.data) setUsers(usersRes.data);
      
      const allTasks = tasksRes.data || [];
      const completed = allTasks.filter(t => t.status === 'done').length;

      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const growth = months.map(m => ({ name: m, users: 0 }));
      usersRes.data?.forEach(u => {
        const monthIndex = new Date(u.created_at).getMonth();
        growth[monthIndex].users += 1;
      });

      const roles: Record<string, number> = {};
      usersRes.data?.forEach(u => {
        roles[u.role] = (roles[u.role] || 0) + 1;
      });
      const roleData = Object.entries(roles).map(([name, value]) => ({ 
        name: name.charAt(0).toUpperCase() + name.slice(1), 
        value,
        color: name === 'admin' ? '#ef4444' : '#3b82f6'
      }));

      setStats({
        totalUsers: usersRes.data?.length || 0,
        totalProjects: projectsRes.count || 0,
        totalTasks: allTasks.length,
        completedTasks: completed,
        growthData: growth,
        roleDistribution: roleData
      });
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId: string, newRole: UserRole) => {
    setUpdatingId(userId);
    try {
      const { error } = await supabase
        .from('users')
        .update({ role: newRole })
        .eq('id', userId);

      if (error) throw error;
      
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      console.error('Error updating role:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (profile?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-center">
        <div className="w-20 h-20 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-3xl flex items-center justify-center mb-6">
          <Shield size={40} />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Akses Ditolak</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm">Halaman ini terbatas untuk sistem administrator saja.</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-24">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <ShieldCheck className="text-blue-600" size={36} /> Manajemen Sistem
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Monitoring performa platform dan manajemen otorisasi pengguna.</p>
        </div>
        <div className="flex items-center gap-4 bg-slate-900 dark:bg-blue-600 text-white px-6 py-3 rounded-2xl shadow-xl shadow-blue-500/10">
          <Activity size={20} className="animate-pulse" />
          <span className="font-black text-sm uppercase tracking-widest">Admin Mode Aktif</span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:shadow-xl transition-all group">
          <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <Users size={28} />
          </div>
          <div>
            <p className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Total Member</p>
            <p className="text-3xl font-black text-slate-900 dark:text-white">{stats.totalUsers}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:shadow-xl transition-all group">
          <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <FolderKanban size={28} />
          </div>
          <div>
            <p className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Total Project</p>
            <p className="text-3xl font-black text-slate-900 dark:text-white">{stats.totalProjects}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between hover:shadow-xl transition-all group">
          <div className="w-14 h-14 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <Activity size={28} />
          </div>
          <div>
            <p className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Interaksi Tugas</p>
            <p className="text-3xl font-black text-slate-900 dark:text-white">{stats.totalTasks}</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-500/20 group">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform backdrop-blur-md">
            <TrendingUp size={28} />
          </div>
          <div>
            <p className="text-xs font-bold text-indigo-100 uppercase tracking-widest mb-1">Efisiensi Global</p>
            <p className="text-3xl font-black">{Math.round((stats.completedTasks / (stats.totalTasks || 1)) * 100)}%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm lg:col-span-2">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-2">
            <TrendingUp size={20} className="text-blue-600" /> Tren Pertumbuhan User Baru
          </h2>
          <div className="h-[300px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart data={stats.growthData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#94a3b8' }} />
                <Tooltip cursor={{ fill: '#f8fafc', radius: 10 }} contentStyle={{ borderRadius: '16px', border: 'none', backgroundColor: '#1e293b', color: '#fff' }} />
                <Bar dataKey="users" fill="#3b82f6" radius={[8, 8, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white flex flex-col">
          <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
             <Shield size={20} className="text-rose-500" /> Distribusi Akses
          </h2>
          <div className="h-[200px] w-full min-w-0 relative">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <PieChart>
                <Pie data={stats.roleDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={8} dataKey="value">
                  {stats.roleDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} cornerRadius={10} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black">{stats.totalUsers}</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total</span>
            </div>
          </div>
          <div className="mt-8 space-y-4">
             {stats.roleDistribution.map((item, i) => (
               <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5">
                 <div className="flex items-center gap-2 uppercase text-[10px] font-black tracking-widest">
                   <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                   <span>{item.name}</span>
                 </div>
                 <span className="text-sm font-black text-blue-400">{item.value}</span>
               </div>
             ))}
          </div>
        </div>
      </div>

      <section className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden p-10">
        <div className="flex flex-col md:flex-row gap-10">
          <div className="md:w-1/3">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
               <Megaphone className="text-amber-500" size={28} /> Broadcast Global
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium mt-3 leading-relaxed">
              Kirimkan pengumuman penting yang akan muncul di dashboard setiap pengguna secara real-time.
            </p>
            
            <form onSubmit={createAnnouncement} className="mt-8 space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Pesan Pengumuman</label>
                <textarea 
                  value={newAnnouncement.message}
                  onChange={(e) => setNewAnnouncement(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Contoh: Maintenance sistem jam 00:00 WIB..."
                  className="w-full p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 font-bold transition-all min-h-[120px] text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tipe Alert</label>
                <div className="flex gap-2">
                  {['info', 'warning', 'success'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setNewAnnouncement(prev => ({ ...prev, type }))}
                      className={cn(
                        "flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                        newAnnouncement.type === type 
                          ? (type === 'info' ? "bg-blue-600 text-white" : type === 'warning' ? "bg-amber-500 text-white" : "bg-emerald-500 text-white")
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
              <button 
                type="submit"
                disabled={isSubmittingAnnouncement || !newAnnouncement.message}
                className="w-full bg-slate-900 dark:bg-blue-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-500/10 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all"
              >
                {isSubmittingAnnouncement ? <Loader2 className="animate-spin" size={20} /> : <><Plus size={20} /> Publish Broadcast</>}
              </button>
            </form>
          </div>

          <div className="md:flex-1 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 md:pl-10 pt-10 md:pt-0">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Riwayat Pengumuman</h3>
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {announcements.length > 0 ? announcements.map((ann) => (
                <div key={ann.id} className={cn(
                  "p-6 rounded-[2rem] border transition-all flex flex-col gap-4",
                  ann.is_active 
                    ? "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 shadow-sm" 
                    : "bg-slate-50 dark:bg-slate-950 border-transparent opacity-60"
                )}>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        ann.type === 'info' ? "bg-blue-500" : ann.type === 'warning' ? "bg-amber-500" : "bg-emerald-500"
                      )} />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{ann.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => toggleAnnouncement(ann.id, ann.is_active)}
                        className={cn(
                          "p-2 rounded-lg transition-colors",
                          ann.is_active ? "text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20" : "text-slate-400 bg-slate-100 dark:bg-slate-800"
                        )}
                        title={ann.is_active ? "Nonaktifkan" : "Aktifkan"}
                      >
                        <Power size={18} />
                      </button>
                      <button 
                        onClick={() => deleteAnnouncement(ann.id)}
                        className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"
                        title="Hapus"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300 leading-relaxed">{ann.message}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] font-medium text-slate-400">{formatDate(ann.created_at)}</span>
                    {ann.is_active && (
                      <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-tighter">Live Sekarang</span>
                    )}
                  </div>
                </div>
              )) : (
                <div className="text-center py-20 bg-slate-50 dark:bg-slate-950 rounded-[2.5rem] border-2 border-dashed border-slate-100 dark:border-slate-800">
                  <Megaphone className="mx-auto text-slate-300 dark:text-slate-700 mb-2" size={40} />
                  <p className="text-slate-400 dark:text-slate-500 font-bold italic text-sm">Belum ada riwayat pengumuman.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
        <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
               Daftar Otoritas <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-xs">{filteredUsers.length}</span>
            </h2>
            <p className="text-slate-400 text-sm font-medium mt-1">Kelola hak akses dan pantau identitas digital pengguna.</p>
          </div>
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Cari user (nama atau email)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-14 pr-8 py-4 bg-slate-50 dark:bg-slate-950 border border-transparent dark:border-slate-800 rounded-3xl focus:outline-none focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 font-bold transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-950/50">
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Identitas</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Akses Kontrol</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Waktu Terdaftar</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              <AnimatePresence>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-10 py-8"><div className="w-40 h-5 bg-slate-100 dark:bg-slate-800 rounded-full"></div></td>
                      <td className="px-8 py-8"><div className="w-20 h-8 bg-slate-100 dark:bg-slate-800 rounded-full"></div></td>
                      <td className="px-8 py-8"><div className="w-32 h-5 bg-slate-100 dark:bg-slate-800 rounded-full"></div></td>
                      <td className="px-10 py-8"><div className="ml-auto w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full"></div></td>
                    </tr>
                  ))
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map((u) => (
                    <motion.tr layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} key={u.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all">
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 font-black text-lg">
                             {u.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <span className="block font-black text-slate-900 dark:text-white text-lg">{u.name}</span>
                            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 mt-0.5 tracking-tighter">
                               <Mail size={12} className="opacity-40" /> {u.email}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-8">
                        <span className={cn(
                          "px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.15em]",
                          u.role === 'admin' ? "bg-rose-500 text-white shadow-xl shadow-rose-500/20" : "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                        )}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-8 py-8 text-sm font-bold text-slate-500 dark:text-slate-400">
                        {formatDate(u.created_at)}
                      </td>
                      <td className="px-10 py-8 text-right">
                        <button onClick={() => updateUserRole(u.id, u.role === 'admin' ? 'member' : 'admin')} disabled={updatingId === u.id || u.id === profile?.id} className={cn("text-xs font-black px-6 py-3 rounded-2xl transition-all disabled:opacity-50", u.role === 'admin' ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400" : "bg-blue-600 text-white shadow-lg")}>
                          {updatingId === u.id ? <Loader2 size={16} className="animate-spin" /> : (u.role === 'admin' ? 'Revoke Admin' : 'Make Admin')}
                        </button>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr><td colSpan={4} className="px-10 py-20 text-center text-slate-400 font-bold italic">Pencarian tidak membuahkan hasil.</td></tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </section>

      <div className="p-10 bg-slate-900 rounded-[3rem] text-white flex flex-col md:flex-row gap-10 items-center justify-between border border-white/5">
         <div className="flex items-start gap-6 max-w-2xl">
            <div className="w-14 h-14 bg-white/10 rounded-3xl flex items-center justify-center shrink-0 text-blue-400">
               <AlertCircle size={28} />
            </div>
            <div>
               <h3 className="text-2xl font-black mb-2">Pusat Otoritas & Keamanan</h3>
               <p className="text-slate-400 font-medium leading-relaxed">Halaman ini memberikan kontrol penuh atas aksesibilitas data. Gunakan otoritas ini secara bertanggung jawab untuk menjaga integritas ekosistem TaskMate.</p>
            </div>
         </div>
         <button className="bg-white text-slate-900 font-black px-10 py-5 rounded-3xl shadow-xl transition-all hover:scale-105 active:scale-95 whitespace-nowrap">
            Download Log Sistem
         </button>
      </div>
    </div>
  );
}
