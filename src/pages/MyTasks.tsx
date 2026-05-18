import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Task, Project } from '../types';
import { 
  CheckSquare, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  FolderKanban,
  ExternalLink,
  Loader2,
  Printer,
  Download
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, cn } from '../lib/utils';
import { printElement } from '../lib/printUtils';
import { motion, AnimatePresence } from 'framer-motion';

export default function MyTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<(Task & { project: Project })[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'todo' | 'progress' | 'done'>('all');

  const exportToCSV = () => {
    const headers = ["Nama Tugas", "Proyek", "Status", "Deadline", "Prioritas"];
    const rows = filteredTasks.map(t => [
      t.title,
      t.project?.title || '-',
      t.status,
      formatDate(t.deadline),
      t.priority
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `tasks_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    const fetchMyTasks = async () => {
      if (!user) return;
      setLoading(true);
      try {
        // SQL Query: Mengambil tugas yang KHUSUS ditugaskan ke user aktif
        const { data, error } = await supabase
          .from('tasks')
          .select('*, project:projects!inner(*)')
          .eq('assigned_to', user.id)
          .order('deadline', { ascending: true });

        if (error) throw error;
        setTasks(data || []);
      } catch (err) {
        console.error('Error fetching my tasks:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyTasks();
  }, [user]);

  const filteredTasks = filter === 'all' 
    ? tasks 
    : tasks.filter(t => t.status === filter);

  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    progress: tasks.filter(t => t.status === 'progress').length,
    done: tasks.filter(t => t.status === 'done').length,
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight transition-colors">Tugas Saya</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium transition-colors">Daftar semua tanggung jawab tugas Anda dari berbagai project.</p>
        </div>
        <div className="flex gap-3 no-print">
          <button 
            onClick={exportToCSV}
            className="p-4 bg-white dark:bg-slate-900 text-slate-400 hover:text-emerald-600 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all flex items-center justify-center gap-2"
            title="Download CSV"
          >
            <Download size={20} />
          </button>
          <button 
            onClick={() => {
              printElement('print-area-tasks');
            }}
            className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold py-4 px-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center gap-3 shrink-0"
          >
            <Printer size={20} /> Cetak
          </button>
          <div className="flex p-1 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm transition-colors">
            <FilterTab active={filter === 'all'} label="Semua" count={stats.total} onClick={() => setFilter('all')} />
            <FilterTab active={filter === 'todo'} label="To Do" count={stats.todo} onClick={() => setFilter('todo')} />
            <FilterTab active={filter === 'progress'} label="Progress" count={stats.progress} onClick={() => setFilter('progress')} />
            <FilterTab active={filter === 'done'} label="Selesai" count={stats.done} onClick={() => setFilter('done')} />
          </div>
        </div>
      </header>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-24 bg-white dark:bg-slate-900 rounded-2xl animate-pulse border border-slate-100 dark:border-slate-800 transition-colors"></div>)}
        </div>
      ) : filteredTasks.length > 0 ? (
        <div className="grid gap-4">
          <AnimatePresence mode="popLayout">
            {filteredTasks.map((task) => (
              <motion.div 
                layout
                key={task.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md dark:hover:shadow-blue-900/10 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 group"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border-2 transition-colors",
                    task.status === 'done' ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400" :
                    task.status === 'progress' ? "bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30 text-blue-600 dark:text-blue-400" :
                    "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-400 dark:text-slate-500"
                  )}>
                    {task.status === 'done' ? <CheckCircle2 size={24} /> : 
                     task.status === 'progress' ? <Clock size={24} /> : 
                     <CheckSquare size={24} />}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors text-lg tracking-tight">{task.title}</h3>
                    <div className="flex items-center gap-3 mt-1 text-sm font-medium">
                      <span className="flex items-center gap-1 text-slate-400 dark:text-slate-500 transition-colors">
                        <FolderKanban size={14} /> {task.project?.title}
                      </span>
                      <span className={cn(
                        "flex items-center gap-1 transition-colors",
                        isDeadlineClose(task.deadline) && task.status !== 'done' ? "text-rose-500 dark:text-rose-400" : "text-slate-400 dark:text-slate-500"
                      )}>
                        <Clock size={14} /> {formatDate(task.deadline)}
                        {isDeadlineClose(task.deadline) && task.status !== 'done' && <AlertCircle size={14} className="animate-pulse" />}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className={cn(
                    "px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors",
                    task.status === 'done' ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30" :
                    task.status === 'progress' ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/30" :
                    "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-100 dark:border-slate-800"
                  )}>
                    {task.status === 'done' ? 'Tuntas' : task.status === 'progress' ? 'Dikerjakan' : 'Belum Mulai'}
                  </div>
                  <Link 
                    to={`/app/projects/${task.project_id}`}
                    className="p-3 text-slate-400 dark:text-slate-600 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-all"
                    title="Buka Project"
                  >
                    <ExternalLink size={20} />
                  </Link>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 py-20 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 flex flex-col items-center justify-center text-center px-4 transition-colors">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300 dark:text-slate-600 mb-6 border border-slate-200 dark:border-slate-800">
            <CheckSquare size={48} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Tidak ada tugas {filter !== 'all' ? filter : ''}</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm transition-colors">Anda saat ini belum memiliki tugas yang perlu dikerjakan pada kategori ini.</p>
        </div>
      )}

      {/* Printable Area - Only used by print utility */}
      <div id="print-area-tasks" className="hidden">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-black mb-2">Laporan Daftar Tugas</h1>
          <p className="text-slate-600 font-bold uppercase tracking-widest text-[10px]">Filter Aktif: {filter.toUpperCase()}</p>
          <p className="text-slate-500 text-sm">Dicetak pada: {new Date().toLocaleString('id-ID')}</p>
        </div>

        <table className="w-full border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-50">
              <th className="border border-slate-200 p-4 text-left font-black uppercase text-[10px] tracking-widest">No</th>
              <th className="border border-slate-200 p-4 text-left font-black uppercase text-[10px] tracking-widest">Nama Tugas</th>
              <th className="border border-slate-200 p-4 text-left font-black uppercase text-[10px] tracking-widest">Nama Proyek</th>
              <th className="border border-slate-200 p-4 text-left font-black uppercase text-[10px] tracking-widest">Deadline</th>
              <th className="border border-slate-200 p-4 text-left font-black uppercase text-[10px] tracking-widest">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.map((task, index) => (
              <tr key={task.id}>
                <td className="border border-slate-200 p-4 font-mono">{index + 1}</td>
                <td className="border border-slate-200 p-4 font-bold text-blue-600">{task.title}</td>
                <td className="border border-slate-200 p-4 font-medium">{task.project?.title || 'Personal'}</td>
                <td className="border border-slate-200 p-4 font-mono text-rose-600">{formatDate(task.deadline)}</td>
                <td className="border border-slate-200 p-4 font-bold uppercase text-[10px]">
                  {task.status === 'done' ? 'Tuntas' : task.status === 'progress' ? 'Diproses' : 'Rencana'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-20 flex justify-between px-10">
          <div className="text-center w-48">
            <p className="mb-20 font-bold uppercase tracking-widest text-[10px] text-slate-400">Pemeriksa</p>
            <div className="border-t-2 border-slate-900 pt-2 font-black">( ........................ )</div>
          </div>
          <div className="text-center w-60">
            <p className="mb-20 font-bold uppercase tracking-widest text-[10px] text-slate-400">Milik Pengguna</p>
            <div className="border-t-2 border-slate-900 pt-2 font-black text-blue-600">( {user?.email} )</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterTab({ active, label, count, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2",
        active 
          ? "bg-slate-900 dark:bg-blue-600 text-white shadow-xl shadow-blue-900/10" 
          : "text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-black/20"
      )}
    >
      {label}
      <span className={cn(
        "px-2 py-0.5 rounded-full text-[10px] font-black transition-colors",
        active ? "bg-white/20 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-600"
      )}>{count}</span>
    </button>
  );
}

function isDeadlineClose(date: string) {
  const deadline = new Date(date);
  const now = new Date();
  const diffTime = deadline.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= 3;
}
