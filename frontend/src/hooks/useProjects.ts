import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getPipelineProjects,
  getAssemblyProjects,
  getCompletedProjects,
  createProject,
  updateProject,
  reorderPipeline,
  startProject,
  moveProject,
  completeProject,
  uncompleteProject,
  backToPipeline,
  deleteProject,
} from '../api/client';
import type { CreateProject, UpdateProject } from '../types';

export function usePipelineProjects() {
  return useQuery({
    queryKey: ['projects', 'pipeline'],
    queryFn: getPipelineProjects,
  });
}

export function useAssemblyProjects() {
  return useQuery({
    queryKey: ['projects', 'assembly'],
    queryFn: getAssemblyProjects,
  });
}

export function useCompletedProjects() {
  return useQuery({
    queryKey: ['projects', 'completed'],
    queryFn: getCompletedProjects,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (project: CreateProject) => createProject(project),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, project }: { id: number; project: UpdateProject }) =>
      updateProject(id, project),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useReorderPipeline() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectIds: number[]) => reorderPipeline(projectIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', 'pipeline'] });
    },
  });
}

export function useStartProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, departmentId }: { id: number; departmentId: number }) =>
      startProject(id, departmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useMoveProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, departmentId }: { id: number; departmentId: number }) =>
      moveProject(id, departmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', 'assembly'] });
    },
  });
}

export function useCompleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => completeProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useUncompleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, departmentId }: { id: number; departmentId: number }) =>
      uncompleteProject(id, departmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useBackToPipeline() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => backToPipeline(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}
