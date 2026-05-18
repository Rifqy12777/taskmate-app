import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Project, ProjectWithStats, ProjectCategory } from '../types';
import { 
  Plus, 
  FolderKanban, 
  Calendar, 
  ChevronRight, 
  Search,
  PlusCircle,
  Loader2,
  X,
  Tag,
  Palette,
  LayoutGrid,
  List,
  AlertCircle,
  Printer
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, cn } from '../lib/utils';
import { printElement } from '../lib/printUtils';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

const CATEGORIES: ProjectCategory[] = ['Bisnis', 'Kreatif', 'Akademik', 'Lomba', 'Lainnya'];
const COLORS = [
  { name: 'Blue', class: 'bg-blue-600', text: 'text-blue-600' },
  { name: 'Emerald', class: 'bg-emerald-600', text: 'text-emerald-600' },
  { name: 'Rose', class: 'bg-rose-600', text: 'text-rose-600' },
  { name: 'Amber', class: 'bg-amber-600', text: 'text-amber-600' },
  { name: 'Indigo', class: 'bg-indigo-600', text: 'text-indigo-600' },
  { name: 'Violet', class: 'bg-violet-600', text: 'text-violet-600' },
];

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Form State
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    deadline: '',
    category: 'Bisnis' as ProjectCategory,
    color: 'bg-blue-600',
  });
  const [isCreating, setIsCreating] = useState(false);

  const fetchProjects = async () => {
    if (!user) return;
    setLoading(true);
    setFetchError(null);
    try {
      // Step 1: SQL Query - Ambil project yang hanya dibuat oleh user aktif
      const { data: projectsData, error } = await supabase
        .from('projects')
        .select('*')
        .eq('created_by', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (projectsData && projectsData.length > 0) {
        // Step 2: Ambil statistik tugas secara relasional
        const enrichedProjects = await Promise.all(
          projectsData.map(async (project) => {
            try {
              const { data: tasks, error: tasksError } = await supabase
                .from('tasks')
                .select('status')
                .eq('project_id', project.id);

              if (tasksError) throw tasksError;

              const total = tasks?.length || 0;
              const completed = tasks?.filter(t => t.status === 'done').length || 0;
              const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

              return {
                ...project,
                total_tasks: total,
                completed_tasks: completed,
                progress,
              };
            } catch (taskErr: any) {
              console.error(`Error fetching tasks for project ${project.id}:`, taskErr);
              return {
                ...project,
                total_tasks: 0,
                completed_tasks: 0,
                progress: 0,
              };
            }
          })
        );
        setProjects(enrichedProjects);
      } else {
        setProjects([]);
      }
    } catch (err: any) {
      console.error('Error fetching projects:', err);
      setFetchError(err.message || 'Gagal terhubung ke database. Cek koneksi internet atau konfigurasi Supabase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setMessage({ type: 'error', text: 'Sesi berakhir. Silakan login kembali.' });
      return;
    }

    setIsCreating(true);
    setMessage(null);
    try {
      // Log for debugging
      console.log('Attempting to create project with user:', user.id);

      const { data, error } = await supabase
        .from('projects')
        .insert({
          title: newProject.title,
          description: newProject.description,
          deadline: newProject.deadline,
          created_by: user.id,
          category: newProject.category,
          color: newProject.color,
        })
        .select();

      if (error) {
        console.error('Supabase error creating project:', error);
        throw error;
      }

      console.log('Project created successfully:', data);
      setMessage({ type: 'success', text: 'Project berhasil dibuat!' });
      setTimeout(() => setIsModalOpen(false), 1500);
      setNewProject({ 
        title: '', 
        description: '', 
        deadline: '', 
        category: 'Bisnis', 
        color: 'bg-blue-600' 
      });
      fetchProjects();
    } catch (err: any) {
      console.error('Error creating project:', err);
      const msg = err.message || '';
      if (msg.includes('permission denied') || msg.includes('row-level security')) {
        setMessage({ type: 'error', text: 'Gagal: Izin ditolak. Silakan cek konfigurasi RLS di dashboard Supabase Anda.' });
      } else {
        setMessage({ type: 'error', text: `Gagal membuat project: ${msg || 'Cek koneksi atau struktur tabel database.'}` });
      }
    } finally {
      setIsCreating(false);
    }
  };

  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight transition-colors">Proyek Saya</h1>
          <div className="flex items-center gap-2 mt-2">
            <p className="text-slate-500 dark:text-slate-400 font-medium transition-colors">Tempat pusat ide dan rencana pribadi luar biasa Anda.</p>
          </div>
        </div>
        <div className="flex gap-4 no-print">
          <button 
            onClick={() => {
              printElement('print-area-projects');
            }}
            className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold py-4 px-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center gap-3 shrink-0"
          >
            <Printer size={20} /> Cetak Laporan
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold py-4 px-8 rounded-2xl shadow-xl hover:shadow-blue-200 dark:shadow-blue-900/20 transition-all flex items-center justify-center gap-3 shrink-0"
          >
            <PlusCircle size={20} /> Buat Project Baru
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Cari nama project..." 
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] py-4 pl-14 pr-6 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/30 font-semibold shadow-sm transition-all text-slate-700 dark:text-slate-200 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm h-fit self-end transition-colors">
           <button 
             onClick={() => setViewMode('grid')}
             className={cn(
               "p-2.5 rounded-xl transition-all",
               viewMode === 'grid' ? "bg-slate-900 dark:bg-blue-600 text-white shadow-md" : "text-slate-400 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"
             )}
           >
             <LayoutGrid size={20} />
           </button>
           <button 
             onClick={() => setViewMode('list')}
             className={cn(
               "p-2.5 rounded-xl transition-all",
               viewMode === 'list' ? "bg-slate-900 dark:bg-blue-600 text-white shadow-md" : "text-slate-400 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"
             )}
           >
             <List size={20} />
           </button>
        </div>
      </div>

      {fetchError && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/30 p-6 rounded-2xl flex items-center gap-4 text-rose-600 dark:text-rose-400">
          <AlertCircle size={24} />
          <div className="flex-1">
            <p className="font-bold">Error Memuat Data</p>
            <p className="text-sm opacity-90">{fetchError}</p>
          </div>
          <button 
            onClick={() => fetchProjects()}
            className="bg-rose-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-rose-700 transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] h-72 animate-pulse border border-slate-100 dark:border-slate-800 shadow-sm transition-colors"></div>
          ))}
        </div>
      ) : filteredProjects.length > 0 ? (
        <div className={cn(
          viewMode === 'grid' 
            ? "grid md:grid-cols-2 lg:grid-cols-3 gap-8" 
            : "flex flex-col gap-4"
        )}>
          {filteredProjects.map((project) => (
            <Link 
              key={project.id} 
              to={`/app/projects/${project.id}`}
              className={cn(
                "bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-2xl dark:hover:shadow-blue-900/10 hover:-translate-y-2 transition-all group overflow-hidden relative",
                viewMode === 'grid' ? "p-8 flex flex-col min-h-[300px]" : "p-6 flex flex-row items-center gap-6"
              )}
            >
              {/* Colored Accent Strip */}
              <div className={cn("absolute top-0 left-0 h-1 transition-all group-hover:h-2", viewMode === 'grid' ? "w-full" : "w-1 h-full", project.color || 'bg-blue-600')} />

              <div className={cn("flex justify-between items-start", viewMode === 'grid' ? "mb-6" : "shrink-0")}>
                <div className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-6",
                  (project.color || 'bg-blue-600').replace('bg-', 'bg-opacity-10 ').replace('600', '100'),
                  (project.color || 'text-blue-600').replace('bg-', 'text-')
                )}>
                  <FolderKanban size={28} />
                </div>
              </div>

              <div className={cn("flex-1", viewMode === 'list' && "flex items-center justify-between w-full")}>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 px-2 py-1 rounded-lg border border-slate-100 dark:border-slate-800/60">{project.category || 'Umum'}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-rose-500 bg-rose-50 dark:bg-rose-900/20 px-2 py-1 rounded-lg border border-rose-100 dark:border-rose-900/30">{formatDate(project.deadline)}</span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-tight mb-2 truncate max-w-xs">{project.title}</h3>
                  {viewMode === 'grid' && <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 line-clamp-2 font-medium italic leading-relaxed transition-colors">{project.description}</p>}
                </div>

                <div className={cn("space-y-4", viewMode === 'list' ? "w-48 shrink-0" : "mt-auto")}>
                  <div className="flex justify-between items-end mb-1">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest transition-colors">Progress</p>
                    <p className="text-sm font-black text-slate-900 dark:text-white transition-colors">{project.progress}%</p>
                  </div>
                  <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-50 dark:border-slate-800 transition-colors">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${project.progress}%` }}
                      className={cn("h-full rounded-full shadow-sm", project.color || 'bg-blue-600')}
                    />
                  </div>
                  {viewMode === 'grid' && (
                    <div className="flex justify-between text-xs font-bold text-slate-400 dark:text-slate-500 pt-2 uppercase tracking-widest transition-colors">
                      <span>{project.total_tasks} Tugas</span>
                      <span className="flex items-center gap-1 text-slate-900 dark:text-slate-200 group-hover:gap-2 transition-all">Papan <ChevronRight size={14} /></span>
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 py-32 rounded-[3.5rem] border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center px-6 transition-colors">
          <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300 dark:text-slate-600 mb-8 border border-slate-100 dark:border-slate-800">
            <PlusCircle size={48} />
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3 tracking-tight">Zonasi Project Kosong</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm font-medium leading-relaxed transition-colors">Saatnya memulai langkah besar. Buat project pertama Anda dan rasakan kemudahan mengatur rencana.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="mt-10 bg-slate-900 dark:bg-blue-600 text-white font-bold py-4 px-10 rounded-2xl shadow-xl hover:scale-105 transition-all"
          >
            Buat Project Sekarang
          </button>
        </div>
      )}

      {/* Create Project Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 transition-colors"
            >
              <div className="p-10">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Project Baru</h2>
                  <button onClick={() => setIsModalOpen(false)} className="bg-slate-100 dark:bg-slate-800 p-2 rounded-xl text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">
                    <X size={20} />
                  </button>
                </div>

                {message && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "mb-8 p-4 rounded-2xl border flex items-center gap-3 font-bold text-sm",
                      message.type === 'success' 
                        ? "bg-emerald-50 border-emerald-100 text-emerald-600" 
                        : "bg-rose-50 border-rose-100 text-rose-600"
                    )}
                  >
                    <AlertCircle size={18} />
                    {message.text}
                  </motion.div>
                )}

                <form onSubmit={handleCreateProject} className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div>
                        <label className="flex items-center gap-2 text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 transition-colors">
                          <FolderKanban size={14} /> Judul Project
                        </label>
                        <input 
                          type="text" 
                          required
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-5 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 focus:bg-white dark:focus:bg-slate-950 transition-all font-bold placeholder:font-medium dark:text-white"
                          placeholder="Misal: Makalah Sosiologi"
                          value={newProject.title}
                          onChange={e => setNewProject({...newProject, title: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="flex items-center gap-2 text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 transition-colors">
                          <Tag size={14} /> Kategori
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {CATEGORIES.map(cat => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setNewProject({...newProject, category: cat})}
                              className={cn(
                                "py-3 px-4 rounded-xl text-xs font-bold border transition-all text-center truncate",
                                newProject.category === cat 
                                  ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200 dark:shadow-blue-900/20" 
                                  : "bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                              )}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <label className="flex items-center gap-2 text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 transition-colors">
                          <Calendar size={14} /> Batas Waktu
                        </label>
                        <input 
                          type="date" 
                          required
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-5 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 focus:bg-white dark:focus:bg-slate-950 transition-all font-bold dark:text-white"
                          value={newProject.deadline}
                          onChange={e => setNewProject({...newProject, deadline: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="flex items-center gap-2 text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 transition-colors">
                          <Palette size={14} /> Warna Aksen
                        </label>
                        <div className="flex flex-wrap gap-3">
                           {COLORS.map(color => (
                             <button
                               key={color.name}
                               type="button"
                               onClick={() => setNewProject({...newProject, color: color.class})}
                               className={cn(
                                 "w-10 h-10 rounded-xl transition-all border-2",
                                 color.class,
                                 newProject.color === color.class ? "border-slate-900 dark:border-white scale-110 shadow-lg" : "border-transparent opacity-60"
                               )}
                             />
                           ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 transition-colors">
                      <List size={14} /> Deskripsi Singkat
                    </label>
                    <textarea 
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-5 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 focus:bg-white dark:focus:bg-slate-950 transition-all min-h-[100px] font-medium dark:text-white"
                      placeholder="Apa inti dari project ini?"
                      value={newProject.description}
                      onChange={e => setNewProject({...newProject, description: e.target.value})}
                    />
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button 
                      type="button" 
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-4 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      Batal
                    </button>
                    <button 
                      type="submit" 
                      disabled={isCreating}
                      className="flex-[2] bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold py-4 px-10 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isCreating ? <Loader2 className="animate-spin" size={20} /> : 'Konfirmasi & Buat'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Printable Area - Only used by print utility */}
      <div id="print-area-projects" className="hidden">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-black mb-2">Laporan Daftar Proyek</h1>
          <p className="text-slate-500 text-sm">Dicetak pada: {new Date().toLocaleString('id-ID')}</p>
        </div>

        <table className="w-full border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-50">
              <th className="border border-slate-200 p-4 text-left font-black uppercase text-[10px] tracking-widest">No</th>
              <th className="border border-slate-200 p-4 text-left font-black uppercase text-[10px] tracking-widest">Nama Proyek</th>
              <th className="border border-slate-200 p-4 text-left font-black uppercase text-[10px] tracking-widest">Kategori</th>
              <th className="border border-slate-200 p-4 text-left font-black uppercase text-[10px] tracking-widest">Deadline</th>
              <th className="border border-slate-200 p-4 text-left font-black uppercase text-[10px] tracking-widest">Progress</th>
              <th className="border border-slate-200 p-4 text-left font-black uppercase text-[10px] tracking-widest">Status</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project, index) => (
              <tr key={project.id}>
                <td className="border border-slate-200 p-4 font-mono">{index + 1}</td>
                <td className="border border-slate-200 p-4 font-bold text-blue-600">{project.title}</td>
                <td className="border border-slate-200 p-4 font-medium">{project.category}</td>
                <td className="border border-slate-200 p-4 font-mono">{formatDate(project.deadline)}</td>
                <td className="border border-slate-200 p-4 font-black">{project.progress}%</td>
                <td className="border border-slate-200 p-4 font-bold uppercase text-[10px]">
                  {project.progress === 100 ? 'Selesai' : project.progress > 0 ? 'Sedang Jalan' : 'Baru'}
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
          <div className="text-center w-64">
            <p className="mb-20 font-bold uppercase tracking-widest text-[10px] text-slate-400">Pengguna Terdaftar</p>
            <div className="border-t-2 border-slate-900 pt-2 font-black text-blue-600">( {user?.email} )</div>
          </div>
        </div>
      </div>
    </div>
  );
}
