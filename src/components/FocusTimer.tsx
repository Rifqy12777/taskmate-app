import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Zap, X, Bell } from 'lucide-react';
import { cn } from '../lib/utils';

interface FocusTimerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FocusTimer({ isOpen, onClose }: FocusTimerProps) {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');

  const switchMode = useCallback(() => {
    if (mode === 'focus') {
      setMode('break');
      setTimeLeft(5 * 60);
    } else {
      setMode('focus');
      setTimeLeft(25 * 60);
    }
    setIsActive(false);
  }, [mode]);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      clearInterval(interval);
      switchMode();
      // Simple notification
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(mode === 'focus' ? "Waktu Istirahat!" : "Kembali Fokus!");
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode, switchMode]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const reset = () => {
    setIsActive(false);
    setTimeLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const progress = mode === 'focus' 
    ? ((25 * 60 - timeLeft) / (25 * 60)) * 100 
    : ((5 * 60 - timeLeft) / (5 * 60)) * 100;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-md"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl p-10 max-w-sm w-full border border-slate-100 dark:border-slate-800 text-center"
          >
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-xl hover:text-slate-900 dark:hover:text-white transition-all"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col items-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-8 border border-amber-100/50 dark:border-amber-900/30">
                <Zap size={14} /> {mode === 'focus' ? 'Sesi Fokus' : 'Istirahat Sejenak'}
              </div>

              <div className="relative w-56 h-56 mb-10">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" className="text-slate-50 dark:text-slate-800" />
                  <motion.circle 
                    cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" 
                    strokeDasharray="283"
                    strokeDashoffset={283 - (283 * progress) / 100}
                    strokeLinecap="round"
                    className={cn("transition-all duration-1000", mode === 'focus' ? "text-blue-600" : "text-emerald-500")}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-black text-slate-900 dark:text-white font-mono tracking-tighter">
                    {formatTime(timeLeft)}
                  </span>
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest mt-2">
                    {mode === 'focus' ? 'Go Focus!' : 'Take Bread'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button 
                  onClick={reset}
                  className="w-14 h-14 bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-2xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 transition-all border border-slate-100 dark:border-slate-800"
                >
                  <RotateCcw size={20} />
                </button>
                <button 
                  onClick={() => setIsActive(!isActive)}
                  className={cn(
                    "w-20 h-20 rounded-[2rem] flex items-center justify-center text-white shadow-xl transition-all scale-110",
                    isActive 
                      ? "bg-slate-900 dark:bg-slate-800 hover:bg-slate-800" 
                      : "bg-blue-600 hover:bg-blue-700 shadow-blue-200 dark:shadow-blue-900/30"
                  )}
                >
                  {isActive ? <Pause size={32} /> : <Play size={32} className="ml-1" />}
                </button>
                <button 
                  className={cn(
                    "w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center transition-all border border-slate-100 dark:border-slate-800",
                    "text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
                  )}
                >
                  <Bell size={20} />
                </button>
              </div>

              <div className="mt-12 flex gap-2">
                <button 
                  onClick={() => { setMode('focus'); setTimeLeft(25 * 60); setIsActive(false); }}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    mode === 'focus' ? "bg-blue-600 text-white" : "bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500"
                  )}
                >
                  Focus
                </button>
                <button 
                  onClick={() => { setMode('break'); setTimeLeft(5 * 60); setIsActive(false); }}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    mode === 'break' ? "bg-emerald-600 text-white" : "bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500"
                  )}
                >
                  Break
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
