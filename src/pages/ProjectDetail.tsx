import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Project, Task, UserProfile, TaskStatus, TaskPriority } from '../types';
import { 
  ArrowLeft, 
  Calendar, 
  Plus, 
  MoreVertical, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  User as UserIcon,
  X,
  Loader2,
  Filter,
  CheckCircle,
  FolderKanban,
  Trash2,
  Layout,
  MessageCircle,
  TrendingUp,
  CheckCircle as CheckCircleIcon,
  Search,
  LayoutGrid,
  List as ListIcon,
  Printer
} from 'lucide-react';
import { formatDate, cn } from '../lib/utils';
import { printElement } from '../lib/printUtils';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

const PRIORITIES: { id: TaskPriority; label: string; color: string }[] = [
  { id: 'low', label: 'Low', color: 'bg-blue-100 text-blue-600' },
  { id: 'medium', label: 'Medium', color: 'bg-amber-100 text-amber-600' },
  { id: 'high', label: 'High', color: 'bg-rose-100 text-rose-600' },
];

export default function ProjectDetail() {
  const { id } = useParams();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [isDeletingProject, setIsDeletingProject] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Edit Task State
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // New Task Form
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assigned_to: '',
    deadline: '',
    priority: 'medium' as TaskPriority,
  });
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const [projectRes, tasksRes] = await Promise.all([
          supabase.from('projects').select('*').eq('id', id).eq('created_by', user?.id).single(),
          supabase.from('tasks').select('*').eq('project_id', id).order('created_at', { ascending: false }),
        ]);

        if (projectRes.error) throw projectRes.error;
        if (tasksRes.error) throw tasksRes.error;

        setProject(projectRes.data);
        setTasks(tasksRes.data || []);
      } catch (err: any) {
        console.error('Error loading project detail:', err);
        setFetchError(err.message || 'Gagal memuat detail proyek. Cek koneksi atau konfigurasi database.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, navigate]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          project_id: id,
          title: newTask.title,
          description: newTask.description,
          assigned_to: user?.id,
          deadline: newTask.deadline,
          priority: newTask.priority,
          status: 'todo',
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setTasks([data, ...tasks]);
      }
      setIsModalOpen(false);
      setNewTask({ title: '', description: '', assigned_to: '', deadline: '', priority: 'medium' });
    } catch (err) {
      console.error('Error creating task:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    
    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('tasks')
        .update({
          title: editingTask.title,
          description: editingTask.description,
          deadline: editingTask.deadline,
          priority: editingTask.priority,
        })
        .eq('id', editingTask.id);

      if (error) throw error;

      setTasks(tasks.map(t => t.id === editingTask.id ? editingTask : t));
      setIsEditModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      console.error('Error updating task:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsEditModalOpen(true);
  };

  const updateTaskStatus = async (taskId: string, newStatus: TaskStatus) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', taskId);

      if (error) throw error;

      setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    } catch (err) {
      console.error('Error updating task status:', err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);

      if (error) throw error;
      setTasks(tasks.filter(t => t.id !== taskId));
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  const confirmDeleteProject = async () => {
    setIsDeletingProject(true);
    try {
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) throw error;
      navigate('/app/projects');
    } catch (err) {
      console.error('Error deleting project:', err);
    } finally {
      setIsDeletingProject(false);
      setShowDeleteConfirm(false);
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         task.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const stats = {
    total: tasks.length,
    done: tasks.filter(t => t.status === 'done').length,
    todo: tasks.filter(t => t.status === 'todo').length,
    progress: tasks.filter(t => t.status === 'progress').length,
  };

  const progress = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;
  const canManage = profile?.role === 'admin' || project?.created_by === user?.id;

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px] animate-pulse">
      <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
      <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Sinkronisasi Papan...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <Link to="/app/projects" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white font-bold transition-colors group">
          <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 shadow-sm transition-all">
            <ArrowLeft size={18} />
          </div>
          Kembali
        </Link>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => printElement('print-project-detail')}
            className="p-3 bg-white dark:bg-slate-900 text-slate-400 hover:text-blue-600 rounded-2xl border border-slate-100 dark:border-slate-800 transition-all shadow-sm"
            title="Cetak Laporan Proyek"
          >
            <Printer size={20} />
          </button>
          {canManage && (
            <button 
              onClick={() => setShowDeleteConfirm(true)}
              disabled={isDeletingProject}
              className="p-3 bg-white dark:bg-slate-900 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-2xl border border-slate-100 dark:border-slate-800 transition-all shadow-sm disabled:opacity-50"
            >
              <Trash2 size={20} />
            </button>
          )}
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-2xl shadow-xl hover:shadow-blue-200 dark:shadow-blue-900/20 transition-all flex items-center gap-2"
          >
            <Plus size={20} /> Tambah Progres
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteConfirm(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] shadow-2xl max-w-sm w-full text-center border border-slate-100 dark:border-slate-800"
            >
              <div className="w-20 h-20 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Hapus Project?</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 font-medium italic">Aksi ini bersifat permanen dan akan menghapus semua data tugas di dalamnya.</p>
              <div className="flex gap-4">
                <button onClick={() => setShowDeleteConfirm(false)} className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">Batal</button>
                <button onClick={confirmDeleteProject} disabled={isDeletingProject} className="flex-1 py-4 bg-rose-600 text-white font-bold rounded-2xl hover:bg-rose-700 transition-all shadow-lg shadow-rose-200 dark:shadow-rose-900/20">
                  {isDeletingProject ? <Loader2 className="animate-spin mx-auto" /> : 'Hapus'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {fetchError && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/30 p-6 rounded-2xl flex flex-col md:flex-row items-center gap-4 text-rose-600 dark:text-rose-400">
          <AlertCircle size={24} className="shrink-0" />
          <div className="flex-1 text-center md:text-left">
            <p className="font-bold">Error Memuat Proyek</p>
            <p className="text-sm opacity-90">{fetchError}</p>
          </div>
          <div className="flex gap-3">
            <Link to="/app/projects" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white font-bold text-sm underline px-2 py-1">
              Bali ke Dashboard
            </Link>
            <button 
              onClick={() => window.location.reload()}
              className="bg-rose-600 text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-rose-700 transition-colors shadow-sm"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      )}

      <header className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden transition-colors">
        <div className={cn("absolute top-0 left-0 w-full h-2", project?.color || 'bg-blue-600')} />
        <div className="flex flex-col lg:flex-row justify-between gap-8 items-start lg:items-center">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-blue-100 dark:border-blue-900/50">{(project as any)?.category || 'Umum'}</span>
              <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                <Calendar size={14} /> Deadline: {formatDate(project?.deadline || '')}
              </div>
            </div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white leading-tight tracking-tight whitespace-pre-wrap">{project?.title}</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-3 font-medium max-w-3xl italic">{project?.description}</p>
          </div>
          
          <div className="shrink-0 flex items-center gap-8 bg-slate-50 dark:bg-slate-950 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 transition-colors">
             <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Progress Proyek</p>
                <div className="flex items-center gap-3">
                   <div className="flex flex-col">
                      <span className="text-3xl font-black text-slate-900 dark:text-white leading-none">{progress}%</span>
                      <span className="text-[10px] font-bold text-emerald-500 uppercase mt-1">{stats.done} Selesai</span>
                   </div>
                   <div className="relative w-14 h-14">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="16" fill="transparent" stroke="currentColor" strokeWidth="4" className="text-slate-200 dark:text-slate-800" />
                      <circle cx="18" cy="18" r="16" fill="transparent" stroke="currentColor" strokeWidth="4" strokeDasharray={`${progress}, 100`} strokeLinecap="round" className="text-blue-600 shadow-xl" />
                    </svg>
                   </div>
                </div>
             </div>
             <div className="w-px h-12 bg-slate-200 dark:bg-slate-800"></div>
             <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Tugas Aktif</p>
                <p className="text-3xl font-black text-slate-900 dark:text-white leading-none">{stats.todo + stats.progress}</p>
             </div>
          </div>
        </div>
      </header>

      {/* Task Controls */}
      <div className="flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full group">
          <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
            <Search size={18} />
          </div>
          <input 
            type="text"
            placeholder="Cari tugas berdasarkan judul atau deskripsi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 focus:border-blue-200 dark:focus:border-blue-800 transition-all font-medium text-sm shadow-sm dark:text-white"
          />
        </div>

        <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
          <button 
            type="button"
            onClick={() => setViewMode('kanban')}
            className={cn(
              "p-2 rounded-xl transition-all flex items-center gap-2 text-xs font-bold",
              viewMode === 'kanban' 
                ? "bg-slate-900 dark:bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/20" 
                : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            )}
            title="Kanban Board"
          >
            <LayoutGrid size={18} />
            <span className="hidden sm:inline">Kanban</span>
          </button>
          <button 
            type="button"
            onClick={() => setViewMode('list')}
            className={cn(
              "p-2 rounded-xl transition-all flex items-center gap-2 text-xs font-bold",
              viewMode === 'list' 
                ? "bg-slate-900 dark:bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/20" 
                : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            )}
            title="List View"
          >
            <ListIcon size={18} />
            <span className="hidden sm:inline">List</span>
          </button>
        </div>
      </div>

      {/* Progress Board / List */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <TaskColumn 
            title="To Do" 
            status="todo" 
            tasks={filteredTasks.filter(t => t.status === 'todo')}
            onUpdateStatus={updateTaskStatus}
            onDeleteTask={handleDeleteTask}
            onEditTask={openEditModal}
          />
          <TaskColumn 
            title="On Progress" 
            status="progress" 
            tasks={filteredTasks.filter(t => t.status === 'progress')}
            onUpdateStatus={updateTaskStatus}
            onDeleteTask={handleDeleteTask}
            onEditTask={openEditModal}
          />
          <TaskColumn 
            title="Done" 
            status="done" 
            tasks={filteredTasks.filter(t => t.status === 'done')}
            onUpdateStatus={updateTaskStatus}
            onDeleteTask={handleDeleteTask}
            onEditTask={openEditModal}
          />
        </div>
      ) : (
        <TaskListView 
          tasks={filteredTasks} 
          onUpdateStatus={updateTaskStatus}
          onDeleteTask={handleDeleteTask}
          onEditTask={openEditModal}
        />
      )}

      {/* Create Task Modal */}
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
              className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/10"
            >
              <div className="p-10">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
                      <Layout size={20} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none">Tugas Baru</h2>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-all">
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleCreateTask} className="space-y-6">
                  <div>
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Judul Tugas</label>
                    <input 
                      type="text" 
                      required
                      autoFocus
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-5 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 focus:bg-white dark:focus:bg-slate-950 transition-all font-bold dark:text-white"
                      placeholder="Masukkan nama tugas..."
                      value={newTask.title}
                      onChange={e => setNewTask({...newTask, title: e.target.value})}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Prioritas</label>
                      <div className="flex gap-2">
                        {PRIORITIES.map(p => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setNewTask({...newTask, priority: p.id})}
                            className={cn(
                              "flex-1 py-3 rounded-xl text-[10px] font-black uppercase border transition-all text-center",
                              newTask.priority === p.id 
                                ? "bg-blue-600 text-white border-transparent shadow shadow-blue-200" 
                                : "bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                            )}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Deadline</label>
                      <input 
                        type="date" 
                        required
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 px-4 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 font-bold dark:text-white"
                        value={newTask.deadline}
                        onChange={e => setNewTask({...newTask, deadline: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Catatan / Deskripsi</label>
                    <textarea 
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-5 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 focus:bg-white dark:focus:bg-slate-950 transition-all min-h-[100px] font-medium text-sm dark:text-white"
                      placeholder="Tambahkan detail tugas..."
                      value={newTask.description}
                      onChange={e => setNewTask({...newTask, description: e.target.value})}
                    />
                  </div>

                  <div className="pt-6 flex gap-4">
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
                      {isCreating ? <Loader2 className="animate-spin" size={20} /> : 'Tambahkan Tugas'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Task Modal */}
      <AnimatePresence>
        {isEditModalOpen && editingTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/10"
            >
              <div className="p-10">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
                      <Layout size={20} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none">Edit Tugas</h2>
                  </div>
                  <button onClick={() => setIsEditModalOpen(false)} className="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-all">
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleUpdateTask} className="space-y-6">
                  <div>
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Judul Tugas</label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-5 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 focus:bg-white dark:focus:bg-slate-950 transition-all font-bold dark:text-white"
                      value={editingTask.title}
                      onChange={e => setEditingTask({...editingTask, title: e.target.value})}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Prioritas</label>
                      <div className="flex gap-2">
                        {PRIORITIES.map(p => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setEditingTask({...editingTask, priority: p.id})}
                            className={cn(
                              "flex-1 py-3 rounded-xl text-[10px] font-black uppercase border transition-all text-center",
                              editingTask.priority === p.id 
                                ? "bg-blue-600 text-white border-transparent shadow shadow-blue-200" 
                                : "bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                            )}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Deadline</label>
                      <input 
                        type="date" 
                        required
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 px-4 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 font-bold dark:text-white"
                        value={editingTask.deadline}
                        onChange={e => setEditingTask({...editingTask, deadline: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Catatan / Deskripsi</label>
                    <textarea 
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-5 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 focus:bg-white dark:focus:bg-slate-950 transition-all min-h-[100px] font-medium text-sm dark:text-white"
                      value={editingTask.description}
                      onChange={e => setEditingTask({...editingTask, description: e.target.value})}
                    />
                  </div>

                  <div className="pt-6 flex gap-4">
                    <button 
                      type="button" 
                      onClick={() => setIsEditModalOpen(false)}
                      className="flex-1 py-4 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      Batal
                    </button>
                    <button 
                      type="submit" 
                      disabled={isUpdating}
                      className="flex-[2] bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold py-4 px-10 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isUpdating ? <Loader2 className="animate-spin" size={20} /> : 'Simpan Perubahan'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Printable Area */}
      <div id="print-project-detail" className="hidden">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-black mb-2">{project?.title}</h1>
          <p className="text-slate-600 font-bold">Laporan Progres Proyek</p>
          <div className="flex justify-center gap-6 mt-4 text-sm">
            <span>Kategori: {project?.category}</span>
            <span>Deadline: {formatDate(project?.deadline || '')}</span>
            <span>Progress: {progress}%</span>
          </div>
        </div>

        <div className="mb-10 p-6 bg-slate-50 border border-slate-200 rounded-xl">
          <h3 className="font-bold mb-2">Deskripsi Proyek:</h3>
          <p className="italic text-slate-600">{project?.description}</p>
        </div>

        <h3 className="text-xl font-bold mb-4">Daftar Tugas & Progres:</h3>
        <table className="w-full border-collapse border border-slate-200">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-200 p-3 text-left">Tugas</th>
              <th className="border border-slate-200 p-3 text-left">Status</th>
              <th className="border border-slate-200 p-3 text-left">Prioritas</th>
              <th className="border border-slate-200 p-3 text-left">Deadline</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(task => (
              <tr key={task.id}>
                <td className="border border-slate-200 p-3">
                  <p className="font-bold">{task.title}</p>
                  <p className="text-xs text-slate-500">{task.description}</p>
                </td>
                <td className="border border-slate-200 p-3 uppercase font-bold text-xs">{task.status}</td>
                <td className="border border-slate-200 p-3 capitalize">{task.priority}</td>
                <td className="border border-slate-200 p-3 font-mono">{formatDate(task.deadline)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-20 flex justify-between px-10">
          <div className="text-center w-48">
            <p className="mb-20 text-slate-400 uppercase text-[10px] font-bold">Manager Proyek</p>
            <div className="border-t border-slate-900 pt-2 font-bold">( {profile?.name} )</div>
          </div>
          <div className="text-center w-48">
            <p className="mb-20 text-slate-400 uppercase text-[10px] font-bold">Tanggal Cetak</p>
            <div className="border-t border-slate-900 pt-2 font-mono">{new Date().toLocaleDateString('id-ID')}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TaskListView({ tasks, onUpdateStatus, onDeleteTask, onEditTask }: any) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-50 dark:border-slate-800">
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Judul Tugas</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Status</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Priority</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Deadline</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
            {tasks.map((task: Task) => (
              <tr key={task.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-8 py-6">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1 group-hover:text-blue-600 transition-colors">{task.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{task.description}</p>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <span className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border",
                    task.status === 'todo' ? "bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-100 dark:border-slate-800" :
                    task.status === 'progress' ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/50" :
                    "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50"
                  )}>
                    {task.status === 'progress' ? 'In Progress' : task.status}
                  </span>
                </td>
                <td className="px-8 py-6">
                  <span className={cn(
                    "text-[9px] px-2 py-1 rounded-lg font-black uppercase tracking-wider",
                    PRIORITIES.find(p => p.id === (task.priority || 'medium'))?.color
                  )}>
                    {task.priority || 'medium'}
                  </span>
                </td>
                <td className="px-8 py-6">
                  <div className={cn(
                    "flex items-center gap-1.5 text-[10px] font-black uppercase",
                    isDeadlineClose(task.deadline) && task.status !== 'done' ? "text-rose-500" : "text-slate-400 dark:text-slate-500"
                  )}>
                    <Calendar size={14} />
                    {formatDate(task.deadline)}
                  </div>
                </td>
                <td className="px-8 py-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => onEditTask(task)}
                      className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                      title="Edit"
                    >
                      <Layout size={18} />
                    </button>
                    <button 
                      onClick={() => onDeleteTask(task.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {tasks.length === 0 && (
              <tr>
                <td colSpan={5} className="px-8 py-20 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 italic">
                    <CheckCircleIcon className="mb-3 opacity-20" size={48} />
                    <p>Tidak ada tugas yang sesuai dengan kriteria filter</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TaskColumn({ title, status, tasks, onUpdateStatus, onDeleteTask, onEditTask }: any) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between px-2">
        <h3 className={cn(
          "font-black text-xs uppercase tracking-[0.2em]",
          status === 'todo' ? 'text-slate-400' :
          status === 'progress' ? 'text-blue-500' : 'text-emerald-500'
        )}>{title} <span className="ml-2 font-medium bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 px-3 py-1 rounded-full border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">{tasks.length}</span></h3>
      </div>

      <div className="space-y-4 min-h-[400px] bg-slate-50/50 dark:bg-slate-950/50 p-4 rounded-[2rem] border border-dashed border-slate-200/50 dark:border-slate-800 transition-colors">
        <AnimatePresence mode="popLayout">
          {tasks.map((task: Task) => (
            <motion.div 
              layout
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl dark:hover:shadow-blue-900/10 transition-all group relative overflow-hidden border-l-4"
              style={{ borderLeftColor: PRIORITIES.find(p => p.id === (task.priority || 'medium'))?.color?.split(' ')[1]?.replace('text-', '') || '#3b82f6' }}
            >
              <div className="flex justify-between items-start mb-4">
                <span className={cn(
                  "text-[9px] px-2 py-1 rounded-lg font-black uppercase tracking-wider",
                  PRIORITIES.find(p => p.id === (task.priority || 'medium'))?.color
                )}>
                  {task.priority || 'medium'}
                </span>
                <div className="relative group/menu">
                  <button className="text-slate-300 dark:text-slate-600 hover:text-slate-900 dark:hover:text-white p-1 opacity-0 group-hover:opacity-100 transition-all">
                    <MoreVertical size={16} />
                  </button>
                  <div className="absolute top-0 right-0 hidden group-hover/menu:block pt-6 z-10 transition-all">
                    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-1 min-w-[140px]">
                      {status !== 'todo' && (
                        <button 
                          onClick={() => onUpdateStatus(task.id, 'todo')}
                          className="w-full text-left px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2 rounded-lg transition-colors"
                        >
                          <Clock size={14} /> Ke To Do
                        </button>
                      )}
                      {status !== 'progress' && (
                        <button 
                          onClick={() => onUpdateStatus(task.id, 'progress')}
                          className="w-full text-left px-3 py-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-700 flex items-center gap-2 rounded-lg transition-colors"
                        >
                          <TrendingUp size={14} /> Ke Progress
                        </button>
                      )}
                      {status !== 'done' && (
                        <button 
                          onClick={() => onUpdateStatus(task.id, 'done')}
                          className="w-full text-left px-3 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-700 flex items-center gap-2 rounded-lg transition-colors"
                        >
                          <CheckCircle2 size={14} /> Selesai
                        </button>
                      )}
                      <div className="h-px bg-slate-100 dark:bg-slate-700 my-1"></div>
                      <button 
                        onClick={() => onEditTask(task)}
                        className="w-full text-left px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2 rounded-lg transition-colors"
                      >
                        <Plus className="rotate-45" size={14} /> Edit Detail
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <h4 className="font-bold text-slate-900 dark:text-white leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-2">{task.title}</h4>
              <p className="text-slate-500 dark:text-slate-400 text-xs mb-6 line-clamp-2 italic font-medium leading-relaxed transition-colors">{task.description}</p>

              <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50 dark:border-slate-800">
                <div className={cn(
                  "flex items-center gap-1.5 text-[9px] font-black uppercase px-2 py-1 rounded-lg transition-colors",
                  isDeadlineClose(task.deadline) && status !== 'done' 
                    ? "bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30" 
                    : "bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-100 dark:border-slate-800"
                )}>
                  <Calendar size={12} /> {formatDate(task.deadline)}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {tasks.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 italic text-sm text-center">
            <CheckCircleIcon className="mb-3 opacity-20" size={32} />
            Tidak ada tugas <br /> di kolom ini
          </div>
        )}
      </div>
    </div>
  );
}

function isDeadlineClose(date: string) {
  const deadline = new Date(date);
  const now = new Date();
  const diffTime = deadline.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= 3;
}
