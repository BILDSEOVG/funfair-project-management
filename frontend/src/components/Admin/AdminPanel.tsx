import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { Button } from '../common/Button';
import { LoginModal } from './LoginModal';
import { ProjectForm } from './ProjectForm';
import { DepartmentManager } from './DepartmentManager';
import type { Department, ProjectSize } from '../../types';
import styles from './Admin.module.css';

interface AdminPanelProps {
  departments: Department[];
  onAddProject: (name: string, description: string, size: ProjectSize) => void;
  onAddDepartment: (name: string, color: string) => void;
  onUpdateDepartment: (id: number, name: string, color: string) => void;
  onReorderDepartments: (departmentIds: number[]) => void;
  onDeleteDepartment: (id: number) => void;
  showProjectForm?: boolean;
  onCloseProjectForm?: () => void;
}

export function AdminPanel({
  departments,
  onAddProject,
  onAddDepartment,
  onUpdateDepartment,
  onReorderDepartments,
  onDeleteDepartment,
  showProjectForm: externalShowForm,
  onCloseProjectForm,
}: AdminPanelProps) {
  const { isAdmin, logout } = useAuth();
  const { t } = useLanguage();
  const [showLogin, setShowLogin] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showDepartmentManager, setShowDepartmentManager] = useState(false);

  // Sync with external show state (for keyboard shortcuts)
  useEffect(() => {
    if (externalShowForm !== undefined) {
      setShowProjectForm(externalShowForm);
    }
  }, [externalShowForm]);

  const handleCloseProjectForm = () => {
    setShowProjectForm(false);
    onCloseProjectForm?.();
  };

  if (!isAdmin) {
    return (
      <>
        <Button onClick={() => setShowLogin(true)} variant="secondary">
          {t('adminLogin')}
        </Button>
        <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
      </>
    );
  }

  return (
    <div className={styles.adminPanel}>
      <div className={styles.adminActions}>
        <Button onClick={() => setShowProjectForm(true)}>
          {t('addProject')}
        </Button>
        <Button onClick={() => setShowDepartmentManager(true)} variant="secondary">
          {t('manageDepartments')}
        </Button>
        <Button onClick={logout} variant="secondary">
          {t('logout')}
        </Button>
      </div>

      <ProjectForm
        isOpen={showProjectForm}
        onClose={handleCloseProjectForm}
        onSubmit={onAddProject}
      />

      <DepartmentManager
        isOpen={showDepartmentManager}
        onClose={() => setShowDepartmentManager(false)}
        departments={departments}
        onAdd={onAddDepartment}
        onUpdate={onUpdateDepartment}
        onReorder={onReorderDepartments}
        onDelete={onDeleteDepartment}
      />
    </div>
  );
}
