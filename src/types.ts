export type UserRole = 'admin' | 'member';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  email?: string;
  bio?: string;
  major?: string;
}

export type ProjectCategory = 'Bisnis' | 'Kreatif' | 'Akademik' | 'Lomba' | 'Lainnya';

export interface Project {
  id: string;
  title: string;
  description: string;
  created_by: string;
  deadline: string;
  created_at: string;
  category?: ProjectCategory;
  color?: string;
}

export type TaskStatus = 'todo' | 'progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  project_id: string;
  title: string;
  description: string;
  assigned_to: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string;
  created_at: string;
}

export interface ProjectWithStats extends Project {
  total_tasks: number;
  completed_tasks: number;
  progress: number;
}
