import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, 
  Mail, 
  Lock, 
  Loader2, 
  User, 
  ArrowRight, 
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      const timer = setTimeout(() => navigate('/app'), 500);
      return () => clearTimeout(timer);
    }
  }, [user, authLoading, navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || authLoading) return;
    
    setLoading(true);
    setMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    
    try {
      if (isRegistering) {
        // Sign Up
        const { error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: name
            }
          }
        });

        if (authError) throw authError;

        setMessage({ 
          type: 'success', 
          text: 'Pendaftaran berhasil! Silakan cek email konfirmasi Anda (termasuk folder SPAM) untuk mengaktifkan akun, lalu silakan masuk.' 
        });
        setIsRegistering(false);
        setPassword(''); // Clear password after registration
      } else {
        // Sign In
        const { data: signInData, error: authError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (authError) {
          if (authError.message.includes('Email not confirmed')) {
            throw new Error('Email Anda belum dikonfirmasi. Pastikan Anda sudah mengklik link aktivasi di email Anda.');
          }
          if (authError.message.includes('Invalid login credentials')) {
            throw new Error('Email atau password salah. Pastikan akun sudah dikonfirmasi.');
          }
          throw authError;
        }

        if (signInData.user) {
          // Extra check for special admin account
          if (cleanEmail === 'admin@gmail.com') {
            try {
              await supabase.from('users').upsert({ 
                id: signInData.user.id, 
                role: 'admin',
                email: cleanEmail,
                name: name || cleanEmail.split('@')[0]
              });
            } catch (upsertError) {
              console.warn('Silent failure on admin upsert:', upsertError);
            }
          }
          navigate('/app');
        } else {
          throw new Error('Gagal masuk. Silakan coba lagi.');
        }
      }
    } catch (err: any) {
      console.error('Auth Error Detailed:', err);
      const errorMessage = err.message || String(err);
      
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError')) {
        setMessage({ 
          type: 'error', 
          text: 'Gagal terhubung ke server (Network Error). Pastikan VITE_SUPABASE_URL benar dan koneksi internet stabil. Jika Anda menggunakan AdBlocker, coba matikan sejenak.' 
        });
      } else if (errorMessage.includes('Database error') || errorMessage.includes('database error')) {
        setMessage({ 
          type: 'error', 
          text: 'Terjadi kesalahan sistem database. Silakan hubungi admin.' 
        });
      } else {
        setMessage({ type: 'error', text: errorMessage });
      }
    } finally {
      setLoading(false);
    }
  };

  // Only show a small indicator if auth is loading, don't block the whole UI
  // unless we are actually processing a login/register action
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col md:flex-row font-sans transition-colors">
      {authLoading && !loading && (
        <div className="fixed top-4 right-4 z-[100] flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-full border border-slate-200 dark:border-slate-800 shadow-lg scale-75 md:scale-100">
          <Loader2 className="animate-spin text-blue-600" size={16} />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Checking Session...</span>
        </div>
      )}
      {/* Brand Side (Desktop) */}
      <div className="hidden md:flex md:w-1/2 bg-slate-900 dark:bg-black p-12 flex-col justify-between relative overflow-hidden transition-colors">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] -mr-64 -mt-64"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] -ml-64 -mb-64"></div>
        </div>

        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/20">
              <CheckCircle size={28} className="text-white" />
            </div>
            <span className="text-2xl font-black text-white tracking-tight">TaskMate</span>
          </Link>
        </div>

        <div className="relative z-10">
          <motion.h2 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-5xl font-black text-white leading-tight mb-6"
          >
            Satu Tempat <br /> Untuk <span className="text-blue-400">Produktif</span> Bersama.
          </motion.h2>
          <p className="text-slate-400 font-medium text-lg max-w-md">
            TaskMate membantu ribuan orang mengelola project tim dengan cara yang paling intuitif.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-slate-500 text-sm font-bold uppercase tracking-widest">
           <Sparkles size={16} className="text-blue-400" /> Versi 1.2.0-STABLE
        </div>
      </div>

      {/* Form Side */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50/30 dark:bg-slate-900/10 transition-colors">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="mb-10 block md:hidden">
            <Link to="/" className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <CheckCircle size={20} className="text-white" />
              </div>
              <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">TaskMate</span>
            </Link>
          </div>

          <div className="space-y-2 mb-8">
            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight transition-colors">
              {isRegistering ? 'Buat Akun' : 'Masuk Kembali'}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium transition-colors">
              {isRegistering ? 'Bergabunglah untuk kolaborasi yang lebih baik.' : 'Lanjutkan progres kolaborasi tim Anda.'}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {message && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className={cn(
                  "mb-6 p-4 rounded-2xl flex items-start gap-3 border text-sm font-bold transition-all",
                  message.type === 'success' 
                    ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400" 
                    : "bg-rose-50 dark:bg-rose-900/20 border-rose-100 dark:border-rose-900/30 text-rose-600 dark:text-rose-400"
                )}
              >
                {message.type === 'success' ? <CheckCircle size={18} className="mt-0.5" /> : <AlertCircle size={18} className="mt-0.5" />}
                {message.text}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleAuth} className="space-y-6">
            {isRegistering && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1 transition-colors">Nama Lengkap</label>
                <div className="relative group">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-5 pl-12 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 focus:border-blue-200 transition-all font-bold text-slate-700 dark:text-white"
                    placeholder="Contoh: Budi Santoso"
                  />
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600 group-focus-within:text-blue-500 transition-colors" size={20} />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1 transition-colors">Email Akun</label>
              <div className="relative group">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-5 pl-12 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 focus:border-blue-200 transition-all font-bold text-slate-700 dark:text-white"
                  placeholder="nama@email.com"
                />
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600 group-focus-within:text-blue-500 transition-colors" size={20} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1 transition-colors">Password Rahasia</label>
              <div className="relative group">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-4 px-5 pl-12 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 focus:border-blue-200 transition-all font-bold text-slate-700 dark:text-white"
                  placeholder="••••••••"
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600 group-focus-within:text-blue-500 transition-colors" size={20} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-slate-900 dark:hover:bg-blue-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-100 dark:shadow-blue-900/20 hover:shadow-slate-200 dark:hover:shadow-blue-900/30 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 h-16"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={22} />
              ) : (
                <>
                  <span>{isRegistering ? 'Daftar Sekarang' : 'Masuk Sekarang'}</span>
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-slate-500 dark:text-slate-400 font-bold text-sm transition-colors">
              {isRegistering ? 'Sudah memiliki akun?' : 'Belum bergabung?'}
              <button
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setMessage(null);
                }}
                className="ml-2 text-blue-600 hover:text-slate-900 dark:hover:text-blue-400 transition-colors"
              >
                {isRegistering ? 'Silakan Masuk' : 'Daftar Gratis'}
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
