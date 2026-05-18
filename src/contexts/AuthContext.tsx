import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [configError, setConfigError] = useState<string | null>(null);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  const refreshProfile = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        let { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', authUser.id)
          .single();

        // If profile doesn't exist, create it (Sync point)
        if (error && error.code === 'PGRST116') {
          console.log('Profile missing, creating one...');
          const { data: newData, error: createError } = await supabase
            .from('users')
            .upsert({
              id: authUser.id,
              email: authUser.email,
              name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0],
              role: authUser.email === 'admin@gmail.com' ? 'admin' : 'member'
            })
            .select()
            .single();
          
          if (!createError) data = newData;
        }

        if (data) {
          setProfile(data);
        } else if (error && error.code !== 'PGRST116') {
          console.error('Error fetching profile:', error);
        }
      } else {
        setProfile(null);
      }
    } catch (err: any) {
      if (err.message?.includes('Lock')) {
        console.warn('Supabase auth lock stolen, this is usually benign.');
      } else {
        console.error('Error in refreshProfile:', err);
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    let subscription: { unsubscribe: () => void } | null = null;

    const initAuth = async () => {
      const loadingTimeout = setTimeout(() => {
        setLoading(false);
      }, 3000);

      try {
        // Just get the current session first
        const { data: { session } } = await supabase.auth.getSession();
        const initialUser = session?.user ?? null;
        setUser(initialUser);
        
        if (initialUser) {
          // Don't await refreshProfile here if we want immediate rendering, 
          // but usually it's fast. Let's keep it but with a timeout if needed.
          refreshProfile();
        }

        // Setup the listener
        const { data: { subscription: sub } } = supabase.auth.onAuthStateChange(async (_event, session) => {
          console.log('Auth state changed:', _event);
          const currentUser = session?.user ?? null;
          
          setUser(currentUser);
          if (currentUser) {
            refreshProfile();
          } else {
            setProfile(null);
          }
          
          setLoading(false);
          clearTimeout(loadingTimeout);
        });
        subscription = sub;

        // Ensure loading is cleared even if listener doesn't fire
        setLoading(false);
        clearTimeout(loadingTimeout);
      } catch (err: any) {
        if (err.message?.includes('Supabase URL and Anon Key are required')) {
          setConfigError(err.message);
        } else if (err.message?.includes('Failed to fetch')) {
          setInitError('Gagal terhubung ke server (Failed to fetch). Periksa koneksi internet atau URL Supabase Anda.');
        } else if (!err.message?.includes('Lock')) {
          console.error('Auth initialization error:', err);
        }
        setLoading(false);
        clearTimeout(loadingTimeout);
      }
    };

    initAuth();

    return () => {
      if (subscription) subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  if (configError || initError) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 border border-red-100 dark:border-red-900/20">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-2xl flex items-center justify-center text-red-600 dark:text-red-400 mb-6 font-black text-2xl">
            !
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">
            {configError ? 'Konfigurasi Diperlukan' : 'Kesalahan Koneksi'}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed font-medium">
            {configError || initError}
          </p>
          {configError ? (
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm text-slate-500 font-mono">
              Buka panel <b>Secrets</b> di AI Studio dan tambahkan:<br/>
              - VITE_SUPABASE_URL<br/>
              - VITE_SUPABASE_ANON_KEY
            </div>
          ) : (
            <button 
              onClick={() => window.location.reload()}
              className="w-full bg-slate-900 dark:bg-blue-600 text-white font-black py-4 rounded-2xl hover:bg-slate-800 transition-all"
            >
              Coba Lagi
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
