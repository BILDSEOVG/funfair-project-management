export type ProjectStatus = 'queued' | 'active' | 'completed';
export type ProjectSize = 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl';

export interface Department {
  id: number;
  name: string;
  color: string;
  position: number;
  created_at: string;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  size: ProjectSize;
  status: ProjectStatus;
  pipeline_position: number | null;
  department_id: number | null;
  department: Department | null;
  created_at: string;
  updated_at: string;
  started_at: string | null;
  completed_at: string | null;
}

export interface CreateProject {
  name: string;
  description?: string;
  size?: ProjectSize;
}

export interface UpdateProject {
  name?: string;
  description?: string;
  size?: ProjectSize;
}

export interface CreateDepartment {
  name: string;
  color?: string;
}

export interface UpdateDepartment {
  name?: string;
  color?: string;
}

export interface LoginResponse {
  token: string;
  expires_at: string;
}
