import { useEffect, useCallback, useState } from 'react';
import { ProjectBoard } from './components/ProjectBoard/ProjectBoard';
import { AdminPanel } from './components/Admin/AdminPanel';
import { LanguageToggle } from './components/common/LanguageToggle';
import { useAuth } from './contexts/AuthContext';
import { useToast } from './contexts/ToastContext';
import { useLanguage } from './contexts/LanguageContext';
import {
  usePipelineProjects,
  useAssemblyProjects,
  useCompletedProjects,
  useCreateProject,
  useUpdateProject,
  useReorderPipeline,
  useStartProject,
  useMoveProject,
  useBackToPipeline,
  useCompleteProject,
  useUncompleteProject,
  useDeleteProject,
} from './hooks/useProjects';
import type { Project, ProjectSize } from './types';
import {
  useDepartments,
  useCreateDepartment,
  useUpdateDepartment,
  useReorderDepartments,
  useDeleteDepartment,
} from './hooks/useDepartments';
import './App.css';

function App() {
  const { isAdmin, isLoading: authLoading } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [showProjectForm, setShowProjectForm] = useState(false);

  const { data: pipelineProjects = [], isLoading: pipelineLoading } = usePipelineProjects();
  const { data: assemblyProjects = [], isLoading: assemblyLoading } = useAssemblyProjects();
  const { data: completedProjects = [], isLoading: completedLoading } = useCompletedProjects();
  const { data: departments = [], isLoading: departmentsLoading } = useDepartments();

  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const reorderPipeline = useReorderPipeline();
  const startProject = useStartProject();
  const moveProject = useMoveProject();
  const backToPipeline = useBackToPipeline();
  const completeProject = useCompleteProject();
  const uncompleteProject = useUncompleteProject();
  const deleteProject = useDeleteProject();

  const createDepartment = useCreateDepartment();
  const updateDepartment = useUpdateDepartment();
  const reorderDepartments = useReorderDepartments();
  const deleteDepartment = useDeleteDepartment();

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === 'n' || e.key === 'N') {
        if (isAdmin) {
          e.preventDefault();
          setShowProjectForm(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdmin]);

  const handleAddProject = (name: string, description: string, size: ProjectSize) => {
    createProject.mutate({ name, description: description || undefined, size });
    setShowProjectForm(false);
  };

  const handleEditProject = useCallback((projectId: number, name: string, description: string, size: ProjectSize) => {
    updateProject.mutate({ id: projectId, project: { name, description: description || undefined, size } });
  }, [updateProject]);

  const handleReorderPipeline = (projectIds: number[]) => {
    reorderPipeline.mutate(projectIds);
  };

  const handleStartProject = (projectId: number, departmentId: number) => {
    startProject.mutate({ id: projectId, departmentId });
  };

  const handleMoveProject = (projectId: number, departmentId: number) => {
    moveProject.mutate({ id: projectId, departmentId });
  };

  const handleBackToPipeline = (projectId: number) => {
    backToPipeline.mutate(projectId);
  };

  const handleCompleteProject = useCallback((projectId: number) => {
    // Find the project to get its department before completing
    const project = assemblyProjects.find((p: Project) => p.id === projectId);
    const departmentId = project?.department_id;
    const projectName = project?.name || 'Project';

    completeProject.mutate(projectId, {
      onSuccess: () => {
        showToast({
          message: `"${projectName}" ${t('projectCompleted')}`,
          type: 'success',
          undoAction: departmentId
            ? () => {
                uncompleteProject.mutate({ id: projectId, departmentId });
              }
            : undefined,
        });
      },
    });
  }, [assemblyProjects, completeProject, showToast, t, uncompleteProject]);

  const handleDeleteProject = useCallback((projectId: number) => {
    // Find the project to store its data for potential restore
    const pipelineProject = pipelineProjects.find((p: Project) => p.id === projectId);
    const assemblyProject = assemblyProjects.find((p: Project) => p.id === projectId);
    const project = pipelineProject || assemblyProject;
    const projectName = project?.name || 'Project';
    const projectData = project
      ? { name: project.name, description: project.description || undefined, size: project.size }
      : null;

    deleteProject.mutate(projectId, {
      onSuccess: () => {
        showToast({
          message: `"${projectName}" ${t('projectDeleted')}`,
          type: 'info',
          undoAction: projectData
            ? () => {
                createProject.mutate(projectData);
              }
            : undefined,
        });
      },
    });
  }, [pipelineProjects, assemblyProjects, deleteProject, showToast, t, createProject]);

  const handleAddDepartment = (name: string, color: string) => {
    createDepartment.mutate({ name, color });
  };

  const handleUpdateDepartment = (id: number, name: string, color: string) => {
    updateDepartment.mutate({ id, department: { name, color } });
  };

  const handleReorderDepartments = (departmentIds: number[]) => {
    reorderDepartments.mutate(departmentIds);
  };

  const handleDeleteDepartment = useCallback((id: number) => {
    if (confirm(t('confirmDeleteDepartment'))) {
      deleteDepartment.mutate(id);
    }
  }, [deleteDepartment, t]);

  const isLoading = authLoading || pipelineLoading || assemblyLoading || completedLoading || departmentsLoading;

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="header-left">
            <h1 className="logo">{t('appTitle')}</h1>
            {isAdmin && <span className="admin-badge">{t('admin')}</span>}
          </div>
          <div className="header-right">
            <LanguageToggle />
            <AdminPanel
              departments={departments}
              onAddProject={handleAddProject}
              onAddDepartment={handleAddDepartment}
              onUpdateDepartment={handleUpdateDepartment}
              onReorderDepartments={handleReorderDepartments}
              onDeleteDepartment={handleDeleteDepartment}
              showProjectForm={showProjectForm}
              onCloseProjectForm={() => setShowProjectForm(false)}
            />
          </div>
        </div>
      </header>

      <main className="main">
        {isLoading ? (
          <div className="loading">
            <div className="spinner" />
            <p>{t('loading')}</p>
          </div>
        ) : (
          <ProjectBoard
            pipelineProjects={pipelineProjects}
            assemblyProjects={assemblyProjects}
            completedProjects={completedProjects}
            departments={departments}
            onReorderPipeline={handleReorderPipeline}
            onStartProject={handleStartProject}
            onMoveProject={handleMoveProject}
            onBackToPipeline={handleBackToPipeline}
            onCompleteProject={handleCompleteProject}
            onDeleteProject={handleDeleteProject}
            onEditProject={handleEditProject}
          />
        )}
      </main>

      <footer className="footer">
        <p>{t('footerText')}</p>
      </footer>
    </div>
  );
}

export default App;
