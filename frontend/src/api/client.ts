import type {
  Project,
  Department,
  CreateProject,
  UpdateProject,
  CreateDepartment,
  UpdateDepartment,
  LoginResponse,
} from '../types';

const API_BASE = '/api';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }
  return response.json();
}

// Auth
export async function login(password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return handleResponse<LoginResponse>(response);
}

export async function verifyAuth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/auth/verify`, {
      headers: getAuthHeaders(),
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Projects
export async function getProjects(): Promise<Project[]> {
  const response = await fetch(`${API_BASE}/projects`);
  return handleResponse<Project[]>(response);
}

export async function getPipelineProjects(): Promise<Project[]> {
  const response = await fetch(`${API_BASE}/projects/pipeline`);
  return handleResponse<Project[]>(response);
}

export async function getAssemblyProjects(): Promise<Project[]> {
  const response = await fetch(`${API_BASE}/projects/assembly`);
  return handleResponse<Project[]>(response);
}

export async function getCompletedProjects(): Promise<Project[]> {
  const response = await fetch(`${API_BASE}/projects/completed`);
  return handleResponse<Project[]>(response);
}

export async function createProject(project: CreateProject): Promise<Project> {
  const response = await fetch(`${API_BASE}/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(project),
  });
  return handleResponse<Project>(response);
}

export async function updateProject(id: number, project: UpdateProject): Promise<Project> {
  const response = await fetch(`${API_BASE}/projects/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(project),
  });
  return handleResponse<Project>(response);
}

export async function reorderPipeline(projectIds: number[]): Promise<Project[]> {
  const response = await fetch(`${API_BASE}/projects/reorder`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ project_ids: projectIds }),
  });
  return handleResponse<Project[]>(response);
}

export async function startProject(id: number, departmentId: number): Promise<Project> {
  const response = await fetch(`${API_BASE}/projects/${id}/start`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ department_id: departmentId }),
  });
  return handleResponse<Project>(response);
}

export async function moveProject(id: number, departmentId: number): Promise<Project> {
  const response = await fetch(`${API_BASE}/projects/${id}/move`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ department_id: departmentId }),
  });
  return handleResponse<Project>(response);
}

export async function completeProject(id: number): Promise<Project> {
  const response = await fetch(`${API_BASE}/projects/${id}/complete`, {
    method: 'PUT',
    headers: getAuthHeaders(),
  });
  return handleResponse<Project>(response);
}

export async function backToPipeline(id: number): Promise<Project> {
  const response = await fetch(`${API_BASE}/projects/${id}/back-to-pipeline`, {
    method: 'PUT',
    headers: getAuthHeaders(),
  });
  return handleResponse<Project>(response);
}

export async function uncompleteProject(id: number, departmentId: number): Promise<Project> {
  const response = await fetch(`${API_BASE}/projects/${id}/uncomplete`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ department_id: departmentId }),
  });
  return handleResponse<Project>(response);
}

export async function deleteProject(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/projects/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail);
  }
}

// Departments
export async function getDepartments(): Promise<Department[]> {
  const response = await fetch(`${API_BASE}/departments`);
  return handleResponse<Department[]>(response);
}

export async function createDepartment(department: CreateDepartment): Promise<Department> {
  const response = await fetch(`${API_BASE}/departments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(department),
  });
  return handleResponse<Department>(response);
}

export async function updateDepartment(id: number, department: UpdateDepartment): Promise<Department> {
  const response = await fetch(`${API_BASE}/departments/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(department),
  });
  return handleResponse<Department>(response);
}

export async function reorderDepartments(departmentIds: number[]): Promise<Department[]> {
  const response = await fetch(`${API_BASE}/departments/reorder`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ department_ids: departmentIds }),
  });
  return handleResponse<Department[]>(response);
}

export async function deleteDepartment(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/departments/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail);
  }
}
