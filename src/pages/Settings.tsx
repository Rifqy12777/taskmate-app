import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { 
  User, 
  Shield, 
  ShieldCheck,
  Mail, 
  Save, 
  Loader2,
  Bell,
  Lock,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Key,
  Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';

export default function Settings() {
  const { profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.name || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [major, setMajor] = useState(profile?.major || '');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ projects: 0, tasks: 0 });
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.email || 'user'}`;

  React.useEffect(() => {
    const fetchStats = async () => {
      if (!profile?.id) return;
      try {
        const [projectsRes, tasksRes] = await Promise.all([
          supabase.from('projects').select('id', { count: 'exact', head: true }).eq('created_by', profile.id),
          supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('assigned_to', profile.id)
        ]);
        setStats({
          projects: projectsRes.count || 0,
          tasks: tasksRes.count || 0
        });
      } catch (err) {
        console.error('Error fetching settings stats:', err);
      }
    };
    fetchStats();
  }, [profile?.id]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const { error } = await supabase
        .from('users')
        .update({ 
          name, 
          bio, 
          major
        })
        .eq('id', profile?.id);

      if (error) throw error;
      
      await refreshProfile();
      setMessage({ type: 'success', text: 'Profil berhasil diperbarui!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Gagal memperbarui profil' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
      <header>
        <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight transition-colors">Pengaturan</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium transition-colors">Kelola informasi profil, preferensi, dan keamanan akun Anda.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column - Forms */}
        <div className="lg:col-span-8 space-y-8">
          <section className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden transition-colors">
             <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
             
             <div className="flex items-center gap-6 mb-10">
                <div className="relative group">
                  <img 
                    src={avatarUrl} 
                    alt="Profile" 
                    className="w-24 h-24 rounded-3xl bg-blue-50 dark:bg-blue-900/30 border-4 border-white dark:border-slate-800 shadow-xl transition-transform group-hover:scale-105"
                  />
                  <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-2 rounded-xl shadow-lg">
                    <ShieldCheck size={16} />
                  </div>
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">Profil Pengguna</h2>
                  <p className="text-slate-400 dark:text-slate-500 font-bold">Informasi publik Anda di TaskMate.</p>
                </div>
             </div>

             <AnimatePresence>
                {message && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={cn(
                      "mb-8 p-5 rounded-2xl flex items-center gap-3 font-bold text-sm border transition-all",
                      message.type === 'success' ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30" : "bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/30"
                    )}
                  >
                    {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                    {message.text}
                  </motion.div>
                )}
             </AnimatePresence>

             <form onSubmit={handleUpdateProfile} className="space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Nama Lengkap</label>
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Masukkan nama Anda..."
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/30 focus:bg-white dark:focus:bg-slate-900 transition-all font-bold text-slate-700 dark:text-slate-200"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Organisasi / Institusi</label>
                    <input 
                      type="text" 
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                      placeholder="Contoh: Universitas Gadjah Mada"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/30 focus:bg-white dark:focus:bg-slate-900 transition-all font-bold text-slate-700 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Biodata Singkat</label>
                  <textarea 
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Ceritakan sedikit tentang keahlian atau peran Anda dalam tim..."
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/30 focus:bg-white dark:focus:bg-slate-900 transition-all font-bold text-slate-700 dark:text-slate-200 resize-none"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1 transition-colors">Alamat Email</label>
                    <div className="relative group">
                      <input 
                        type="email" 
                        disabled
                        value={profile?.email || ''}
                        className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 px-6 text-slate-400 dark:text-slate-600 cursor-not-allowed font-bold transition-colors"
                      />
                      <Lock className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600" size={18} />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-1">Peran Akses</label>
                    <div className="flex items-center gap-3 bg-slate-900 dark:bg-blue-600 text-white px-6 py-4 rounded-2xl shadow-lg shadow-slate-200 dark:shadow-blue-900/20">
                      <Shield size={18} className="text-blue-400 dark:text-blue-200" />
                      <span className="text-sm font-black uppercase tracking-widest leading-none">{profile?.role}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="bg-blue-600 hover:bg-slate-900 dark:hover:bg-blue-500 text-white font-black py-4 px-10 rounded-2xl shadow-xl shadow-blue-100 dark:shadow-blue-900/20 hover:shadow-slate-200 dark:hover:shadow-blue-900/30 transition-all flex items-center justify-center gap-3 disabled:opacity-70 group"
                  >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : (
                      <>
                        <Save size={20} className="group-hover:scale-110 transition-transform" /> 
                        Simpan Perubahan
                      </>
                    )}
                  </button>
                </div>
             </form>
          </section>
        </div>

        {/* Right Column - Stats & Info */}
        <div className="lg:col-span-4 space-y-8">
           <section className="bg-slate-900 dark:bg-slate-950 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden border border-white/5 transition-colors">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 dark:bg-blue-500/20 rounded-full blur-3xl -mr-16 -mt-16"></div>
              
              <h3 className="text-xl font-black text-white mb-8 relative z-10 tracking-tight">Status Akun</h3>
              
              <div className="space-y-6 relative z-10">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-blue-400 transition-colors">
                      <Mail size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Email Terdaftar</p>
                      <p className="text-xs font-bold text-white truncate max-w-[160px]">{profile?.email}</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-emerald-400 transition-colors">
                      <Database size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Database Provider</p>
                      <p className="text-xs font-bold text-white transition-colors">Supabase Cloud (Enterprise)</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-400 transition-colors">
                      <Smartphone size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">App Version</p>
                      <p className="text-xs font-bold text-white">TaskMate v1.2.0-STABLE</p>
                    </div>
                 </div>
              </div>

              <div className="mt-10 pt-10 border-t border-white/5 flex gap-4">
                <div className="flex-1 text-center bg-white/5 p-4 rounded-3xl border border-white/5">
                   <p className="text-[8px] font-black text-slate-500 uppercase mb-1">Projects</p>
                   <p className="text-lg font-black text-white">{stats.projects}</p>
                </div>
                <div className="flex-1 text-center bg-white/5 p-4 rounded-3xl border border-white/5">
                   <p className="text-[8px] font-black text-slate-500 uppercase mb-1">My Tasks</p>
                   <p className="text-lg font-black text-white">{stats.tasks}</p>
                </div>
              </div>
           </section>

           <div className="p-8 bg-blue-50 dark:bg-blue-900/10 rounded-[2rem] border border-blue-100 dark:border-blue-900/30 flex items-start gap-4 transition-colors">
              <div className="text-blue-600 dark:text-blue-400 mt-1">
                <AlertCircle size={20} />
              </div>
              <p className="text-sm font-bold text-blue-700/80 dark:text-blue-300/80 leading-relaxed italic transition-colors">
                "TaskMate didesain untuk kolaborasi yang jujur. Pastikan nama lengkap Anda sesuai agar rekan setim dapat mengenali Anda dengan mudah."
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}
