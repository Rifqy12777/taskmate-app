import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  CheckCircle, 
  Users, 
  BarChart3, 
  ArrowRight, 
  Zap, 
  Shield, 
  Calendar, 
  Layout,
  MessageSquare,
  Sparkles,
  Globe,
  Rocket
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useTheme } from '../contexts/ThemeContext';

export default function LandingPage() {
  const { theme } = useTheme();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1]
      }
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 font-sans selection:bg-blue-100 selection:text-blue-900 transition-colors duration-500">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800/60 transition-colors">
        <div className="container mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200 dark:shadow-blue-900/20">
              <CheckCircle className="text-white" size={24} />
            </div>
            <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">TaskMate</span>
          </div>
          
          <div className="hidden md:flex items-center gap-10">
            <a href="#fitur" className="text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest text-[10px]">Fitur</a>
            <a href="#testimoni" className="text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest text-[10px]">Testimoni</a>
            <a href="#faq" className="text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest text-[10px]">FAQ</a>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-blue-600 px-4 py-2 transition-colors">
              Masuk
            </Link>
            <Link to="/login" className="bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-bold px-8 py-4 rounded-2xl shadow-xl shadow-blue-900/10 hover:translate-y-[-2px] active:translate-y-[0px] transition-all">
              Daftar Gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-44 pb-32 overflow-hidden">
        {/* Animated Background Mesh */}
        <div className="absolute top-0 left-0 w-full h-full -z-20 opacity-40 dark:opacity-20">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/30 blur-[120px] rounded-full animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-sky-400/30 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="container mx-auto px-6 relative z-10 text-center"
        >
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white text-[10px] font-black uppercase tracking-[0.2em] mb-10 shadow-sm transition-colors"
          >
            <Sparkles size={14} className="text-blue-600" /> Solusi No. 1 Untuk Produktivitas Anda
          </motion.div>
          
          <motion.h1 
            variants={itemVariants}
            className="text-6xl md:text-8xl lg:text-9xl font-black text-slate-900 dark:text-slate-50 leading-[0.95] tracking-tighter mb-10 font-display"
          >
            Produktivitas <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-sky-400">Tanpa Batas</span>
          </motion.h1>
          
          <motion.p 
            variants={itemVariants}
            className="text-xl md:text-2xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed mb-14"
          >
            Platform produktivitas yang dirancang untuk pribadi ambisius. Selesaikan tugas Anda dengan cara yang lebih cerdas, bukan lebih keras.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-20"
          >
            <Link to="/login" className="h-20 px-12 bg-blue-600 hover:bg-slate-900 dark:hover:bg-blue-700 text-white font-black rounded-3xl shadow-2xl shadow-blue-200 dark:shadow-blue-900/30 transition-all flex items-center justify-center gap-3 group text-xl hover:scale-105 active:scale-95">
              Mulai Sekarang <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
            </Link>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="flex flex-col items-center gap-6"
          >
            <div className="flex -space-x-4">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="w-14 h-14 rounded-full border-4 border-white dark:border-slate-950 bg-slate-100 dark:bg-slate-900 flex items-center justify-center overflow-hidden shadow-lg">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 10}`} alt="user" />
                </div>
              ))}
              <div className="w-14 h-14 rounded-full border-4 border-white dark:border-slate-950 bg-blue-600 flex items-center justify-center text-[10px] font-black text-white shadow-lg">4k+</div>
            </div>
            <p className="text-sm font-bold text-slate-400 dark:text-slate-500 transition-colors uppercase tracking-widest">Dipercaya oleh ribuan profesional dan pelajar di Indonesia</p>
          </motion.div>
        </motion.div>

        {/* Decorative Floating Card */}
        <motion.div 
          animate={{ y: [0, -30, 0], rotate: [0, 2, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-60 left-[5%] hidden 2xl:block opacity-50 hover:opacity-100 transition-opacity"
        >
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-md p-6 rounded-[2rem] shadow-2xl border border-white/20 dark:border-slate-800/20 flex flex-col gap-4">
             <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-rose-500 rounded-full animate-ping"></div>
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Live Updates</span>
             </div>
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                   <Zap size={20} />
                </div>
                <div>
                   <p className="text-sm font-black text-slate-900 dark:text-white">New Task Added</p>
                   <p className="text-[10px] font-medium text-slate-400">2 minutes ago</p>
                </div>
             </div>
          </div>
        </motion.div>
      </section>

      {/* Trusted By / University Cloud */}
      <section className="py-20 bg-white dark:bg-slate-950 transition-colors border-y border-slate-100 dark:border-slate-900">
        <div className="container mx-auto px-6">
          <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-600 mb-12">Digunakan oleh tim dari</p>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all duration-700">
            {["Tech", "Creative", "Finance", "Agency", "Startup", "Education"].map((cat) => (
              <span key={cat} className="text-2xl md:text-3xl font-black text-slate-400 dark:text-slate-700 hover:text-blue-600 transition-colors cursor-default">{cat}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Bento Grid Features */}
      <section id="fitur" className="py-40 bg-slate-50/50 dark:bg-slate-900/20 transition-colors relative">
        <div className="container mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-4xl mx-auto mb-24"
          >
            <h2 className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white tracking-tighter mb-8 font-display">Satu Alat, <br /> Sejuta Kemudahan.</h2>
            <p className="text-xl text-slate-500 dark:text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed">Kami menggabungkan semua kebutuhan organisasi Anda ke dalam satu platform yang indah dan sangat cepat.</p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Main Feature - Kanban */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-12 xl:col-span-7 bg-white dark:bg-slate-900 p-12 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group transition-all hover:shadow-2xl hover:shadow-blue-500/5"
            >
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-12">
                  <div className="max-w-md">
                    <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-3xl flex items-center justify-center mb-8">
                      <Layout size={32} />
                    </div>
                    <h3 className="text-4xl font-black text-slate-900 dark:text-white mb-4 tracking-tight font-display">Manajemen Tugas Personal</h3>
                    <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed">Visualisasikan progress Anda dengan papan kanban yang intuitif. Atur tugas pribadi Anda dari 'To Do' ke 'Done' dengan kepuasan maksimal.</p>
                  </div>
                  <div className="flex-1 w-full max-w-sm space-y-4">
                    {[1, 2, 3].map(i => (
                      <motion.div 
                        whileHover={{ x: 10 }}
                        key={i} 
                        className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between transition-colors shadow-sm"
                      >
                         <div className="flex items-center gap-4">
                            <div className={cn("w-3 h-3 rounded-full", i === 1 ? "bg-blue-500" : i === 2 ? "bg-amber-500" : "bg-emerald-500")} />
                            <span className="text-sm font-black text-slate-700 dark:text-slate-300">Project Beta #{i}</span>
                         </div>
                         <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
                      </motion.div>
                    ))}
                  </div>
               </div>
            </motion.div>

            {/* Feature - Focus Mode */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-6 xl:col-span-5 bg-slate-900 dark:bg-slate-950 p-12 rounded-[3.5rem] text-white relative overflow-hidden group border border-white/5"
            >
               <div className="relative z-10 h-full flex flex-col justify-between">
                  <div>
                    <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center mb-10">
                      <Zap size={32} className="text-amber-400" />
                    </div>
                    <h3 className="text-4xl font-black mb-6 tracking-tight font-display">Deep Focus Mode</h3>
                    <p className="text-slate-400 text-lg font-medium leading-relaxed">Gunakan timer Pomodoro terintegrasi untuk menjaga fokus Anda selama 25 menit sesi intensif. Belajar jadi lebih terstruktur.</p>
                  </div>
                  <div className="mt-12">
                     <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          animate={{ width: ["0%", "100%"] }}
                          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                          className="h-full bg-amber-400"
                        />
                     </div>
                  </div>
               </div>
               <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-amber-600/10 rounded-full blur-[100px]"></div>
            </motion.div>

            {/* Feature - Deadlines */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-6 bg-blue-600 p-12 rounded-[3.5rem] text-white relative group shadow-2xl shadow-blue-900/30 overflow-hidden"
            >
               <div className="relative z-10">
                 <Calendar size={40} className="mb-10 text-blue-200" />
                 <h3 className="text-3xl font-black mb-4 tracking-tight font-display">Deadline Manager</h3>
                 <p className="text-blue-100 text-lg font-medium leading-relaxed">Jangan biarkan kuis atau tugas besar terlewat. TaskMate akan mengingatkan Anda saat deadline sudah dekat.</p>
               </div>
               <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -mr-24 -mt-24 blur-2xl"></div>
            </motion.div>

            {/* Feature - Responsiveness */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-6 bg-white dark:bg-slate-900 p-12 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-sm relative group overflow-hidden transition-all hover:shadow-2xl hover:shadow-sky-500/5"
            >
               <Globe size={40} className="mb-10 text-sky-500" />
               <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-4 tracking-tight font-display">Akses Cloud</h3>
               <p className="text-slate-500 dark:text-slate-400 text-lg font-medium leading-relaxed">Semua data Anda tersinkronisasi secara real-time. Kerjakan di kantor, rumah, atau saat di jalan.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust / Testimonial Section */}
      <section id="testimoni" className="py-40 bg-white dark:bg-slate-950 transition-colors relative overflow-hidden">
        <div className="container mx-auto px-6">
           <div className="grid lg:grid-cols-2 gap-24 items-center">
               <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                 <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-3xl flex items-center justify-center mb-10 shadow-sm">
                    <Rocket size={32} />
                 </div>
                 <h2 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tighter mb-10 font-display">Kunci Sukses Akademik <br /> Ada di Tangan Anda.</h2>
                 <p className="text-xl text-slate-500 dark:text-slate-400 font-medium mb-12 leading-relaxed">TaskMate dirancang untuk kolaborasi modern. Kami memahami tekanan tenggat waktu yang padat dan alur kerja yang kompleks. Dengan alat yang tepat, Anda bisa mengorganisir segalanya dengan tenang.</p>
                 <div className="space-y-6">
                    {["Manajemen waktu lebih teratur", "Pantau progress belajar real-time", "Antarmuka bersih & minim distraksi"].map((item, i) => (
                      <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        key={i} 
                        className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/50 transition-colors"
                      >
                         <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
                            <CheckCircle size={18} />
                         </div>
                         <span className="font-bold text-slate-700 dark:text-slate-300">{item}</span>
                      </motion.div>
                    ))}
                 </div>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="relative"
              >
                 <div className="aspect-square bg-slate-100 dark:bg-slate-900 rounded-[4rem] overflow-hidden shadow-2xl relative border border-slate-100 dark:border-slate-800 transition-colors">
                    <img 
                      src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop" 
                      alt="Student Collaboration" 
                      className="w-full h-full object-cover grayscale opacity-40 contrast-125 transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/40 to-transparent mix-blend-overlay"></div>
                 </div>
                 {/* Floating Card */}
                 <motion.div 
                    initial={{ y: 40, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4, type: 'spring' }}
                    className="absolute -bottom-16 -left-16 bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-2xl border border-slate-100 dark:border-slate-800 max-w-[320px] transition-colors"
                 >
                    <div className="flex gap-1 text-amber-400 mb-6">
                      {[1,2,3,4,5].map(i => <Sparkles key={i} size={18} fill="currentColor" />)}
                    </div>
                    <p className="text-lg font-bold text-slate-900 dark:text-white leading-relaxed mb-6 font-display">"TaskMate merubah cara saya mengatur jadwal. Sangat intuitif!"</p>
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-blue-100 rounded-full"></div>
                       <div>
                          <p className="text-sm font-black text-slate-900 dark:text-white">Anggara Putra</p>
                          <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mt-0.5">Freelancer</p>
                       </div>
                    </div>
                 </motion.div>
              </motion.div>
           </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-40 bg-slate-50/50 dark:bg-slate-900/10 transition-colors">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tighter mb-16 font-display text-center">Sering Ditanyakan.</h2>
            <div className="grid gap-6">
              {[
                { q: "Apakah TaskMate gratis selamanya?", a: "Ya! Versi dasar TaskMate akan selalu gratis. Kami percaya alat produktivitas harus bisa diakses oleh siapa saja yang ingin berkembang." },
                { q: "Berapa banyak project yang bisa saya buat?", a: "Untuk akun gratis, Anda bisa membuat hingga 10 project aktif secara bersamaan." },
                { q: "Apakah data saya aman?", a: "Sangat aman. Kami menggunakan enkripsi standar industri dan tidak akan pernah menjual data pribadi Anda kepada pihak ketiga." },
                { q: "Bisa digunakan di smartphone?", a: "Tentu! TaskMate adalah aplikasi web responsif (PWA) yang bisa Anda install langsung ke home screen HP Anda." }
              ].map((item, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  key={i} 
                  className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm"
                >
                  <h4 className="text-lg font-black text-slate-900 dark:text-white mb-3 font-display">{item.q}</h4>
                  <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{item.a}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-40 bg-white dark:bg-slate-950 transition-colors relative">
        <div className="container mx-auto px-6">
           <motion.div 
             initial={{ opacity: 0, scale: 0.95 }}
             whileInView={{ opacity: 1, scale: 1 }}
             viewport={{ once: true }}
             className="bg-slate-900 dark:bg-blue-600 rounded-[4rem] py-32 px-10 text-center relative overflow-hidden shadow-3xl shadow-blue-900/20"
           >
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/30 dark:bg-white/10 rounded-full blur-[120px] -mr-64 -mt-64 animate-pulse"></div>
              <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-600/30 dark:bg-sky-400/10 rounded-full blur-[120px] -ml-64 -mb-64 animate-pulse" style={{ animationDelay: '2s' }}></div>
              
              <div className="relative z-10 max-w-4xl mx-auto">
                 <div className="mb-12 inline-flex items-center justify-center p-6 bg-white/10 rounded-full backdrop-blur-md">
                    <Rocket size={64} className="text-white animate-bounce" />
                 </div>
                 <h2 className="text-5xl md:text-8xl font-black text-white tracking-tighter mb-10 font-display">Siap Jadi <br /> Luar Biasa?</h2>
                 <p className="text-2xl text-blue-100 max-w-2xl mx-auto mb-16 font-medium leading-relaxed">Gabung bersama ribuan pengguna lainnya dan rasakan lompatan produktivitas yang nyata.</p>
                 <Link to="/login" className="inline-flex items-center gap-4 bg-white hover:scale-105 active:scale-95 text-slate-900 font-black px-12 py-6 rounded-[2rem] shadow-2xl transition-all h-20 text-2xl group">
                    Daftar Sekarang <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
                 </Link>
              </div>
           </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 transition-colors">
         <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-4 gap-20 mb-20">
               <div className="col-span-2">
                  <div className="flex items-center gap-3 mb-10">
                    <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                      <CheckCircle className="text-white" size={28} />
                    </div>
                    <span className="text-3xl font-black tracking-tight text-slate-900 dark:text-white font-display">TaskMate</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 font-medium max-w-sm leading-relaxed text-lg">Platform produktivitas pribadi nomer satu di Indonesia. Mari tumbuh dan sukses bersama.</p>
               </div>
               <div>
                  <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-widest text-xs mb-10">Navigasi</h4>
                  <ul className="space-y-6">
                     {["Fitur", "Testimoni", "FAQ"].map(item => (
                       <li key={item}><a href={`#${item.toLowerCase()}`} className="text-base font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest text-[10px]">{item}</a></li>
                     ))}
                  </ul>
               </div>
               <div>
                  <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-widest text-xs mb-10 transition-colors">Sosial</h4>
                  <ul className="space-y-6">
                     {["Instagram", "Twitter", "LinkedIn"].map(item => (
                       <li key={item}><a href="#" className="text-base font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 transition-colors">{item}</a></li>
                     ))}
                  </ul>
               </div>
            </div>
            <div className="flex flex-col md:flex-row justify-between items-center gap-10 pt-16 border-t border-slate-50 dark:border-slate-900">
               <p className="text-sm font-bold text-slate-400 dark:text-slate-600">© 2024 TaskMate Labs. Karya anak bangsa untuk dunia.</p>
               <div className="flex gap-12">
                  <a href="#" className="text-sm font-bold text-slate-400 dark:text-slate-600 hover:text-slate-500 transition-colors underline decoration-slate-200 dark:decoration-slate-800 decoration-2 underline-offset-4">Privacy Policy</a>
                  <a href="#" className="text-sm font-bold text-slate-400 dark:text-slate-600 hover:text-slate-500 transition-colors underline decoration-slate-200 dark:decoration-slate-800 decoration-2 underline-offset-4">Terms of Service</a>
               </div>
            </div>
         </div>
      </footer>
    </div>
  );
}
