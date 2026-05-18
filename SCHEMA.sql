-- Skema Database Lengkap untuk TaskMate (Personal Edition)
-- Salin dan jalankan di SQL Editor Supabase Anda

-- 1. Tabel Users (Menyimpan profil tambahan dari auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    name TEXT,
    role TEXT DEFAULT 'member',
    bio TEXT,
    major TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Tabel Projects
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    deadline TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
    category TEXT DEFAULT 'Pribadi',
    color TEXT DEFAULT 'bg-blue-600',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pastikan kolom category ada jika tabel sudah pernah dibuat sebelumnya
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Pribadi';
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS color TEXT DEFAULT 'bg-blue-600';

-- 3. Tabel Tasks
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    assigned_to UUID REFERENCES public.users(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'todo',
    priority TEXT DEFAULT 'medium',
    deadline TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Tabel Announcements (Broadcast Global)
CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info', -- info, warning, success
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pastikan kolom priority dan deadline ada di tasks
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'medium';
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS deadline TIMESTAMP WITH TIME ZONE;

-- KEAMANAN (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- 1. Bersihkan kebijakan lama secara menyeluruh
DROP POLICY IF EXISTS "Users can manage own profile" ON public.users;
DROP POLICY IF EXISTS "Users can manage own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can manage own tasks" ON public.tasks;
DROP POLICY IF EXISTS "Everyone can read active announcements" ON public.announcements;
DROP POLICY IF EXISTS "Admins can manage announcements" ON public.announcements;

-- 2. Buat Kebijakan Baru yang Ketat (Strict)
-- Announcements Policies
CREATE POLICY "Everyone can read active announcements" ON public.announcements 
    FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins can manage announcements" ON public.announcements 
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );
-- Users: User bisa mengelola profilnya sendiri
CREATE POLICY "Users can manage own profile" ON public.users 
    FOR ALL USING (auth.uid() = id);

-- Projects: Hanya pemilik yang bisa mengelola, tapi bisa dilihat jika ada tugas yang ditugaskan ke user
CREATE POLICY "Users can manage own projects" ON public.projects 
    FOR ALL USING (
        auth.uid() = created_by OR
        EXISTS (
            SELECT 1 FROM public.tasks 
            WHERE tasks.project_id = projects.id 
            AND tasks.assigned_to = auth.uid()
        )
    );

-- Tasks: User hanya bisa melihat tugas yang DITUGASKAN kepadanya 
-- ATAU tugas dalam project yang DIA miliki
CREATE POLICY "Users can manage own tasks" ON public.tasks 
    FOR ALL USING (
        auth.uid() = assigned_to OR
        EXISTS (
            SELECT 1 FROM public.projects 
            WHERE projects.id = tasks.project_id 
            AND projects.created_by = auth.uid()
        )
    );

-- 3. SQL Query untuk Laporan Proyek (Gunakan ini di SQL Editor Supabase)
-- Query ini menghitung progress secara otomatis
/*
SELECT 
    p.id,
    p.title AS "Nama Proyek",
    p.category AS "Kategori",
    p.deadline AS "Tenggat Waktu",
    (SELECT COUNT(*) FROM public.tasks t WHERE t.project_id = p.id) as "Total Tugas",
    (SELECT COUNT(*) FROM public.tasks t WHERE t.project_id = p.id AND t.status = 'done') as "Selesai",
    CASE 
        WHEN (SELECT COUNT(*) FROM public.tasks t WHERE t.project_id = p.id) = 0 THEN 0
        ELSE ROUND(((SELECT COUNT(*) FROM public.tasks t WHERE t.project_id = p.id AND t.status = 'done')::float / 
             NULLIF((SELECT COUNT(*) FROM public.tasks t WHERE t.project_id = p.id), 0)::float) * 100)
    END as "Progress (%)"
FROM public.projects p
WHERE p.created_by = auth.uid()
ORDER BY p.created_at DESC;
*/
