import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  horizontalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useDroppable } from '@dnd-kit/core';
import { useState, useMemo, useCallback } from 'react';
import type { Project, Department, ProjectSize } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage, type TranslateFunction } from '../../contexts/LanguageContext';
import { ProjectForm } from '../Admin/ProjectForm';
import styles from './ProjectBoard.module.css';

// Size to color mapping (green = small, yellow = medium, red = large)
const SIZE_COLORS: Record<ProjectSize, string> = {
  xs: '#4caf50',  // bright green
  s: '#8bc34a',   // light green
  m: '#ffeb3b',   // yellow
  l: '#ff9800',   // orange
  xl: '#ff5722',  // red-orange
  xxl: '#f44336', // red
};

// Fireworks colors
const FIREWORK_COLORS = ['#F7D354', '#5DBB63', '#C75B5B', '#A8D8EA', '#FF69B4', '#FFD700'];

// Balloon colors
const BALLOON_COLORS = ['#FF6B6B', '#C75B5B', '#E74C3C', '#FF4757', '#FF6348'];

// Floating balloon animation
function FloatingBalloon({ x, onComplete }: { x: number; onComplete: () => void }) {
  const color = useMemo(() => BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)], []);

  useState(() => {
    const timer = setTimeout(onComplete, 3000);
    return () => clearTimeout(timer);
  });

  return (
    <div className={styles.balloonContainer} style={{ left: x }}>
      <div className={styles.balloon} style={{ background: color }}>
        <div className={styles.balloonShine}></div>
      </div>
      <div className={styles.balloonString}></div>
    </div>
  );
}

// Fireworks component
function Fireworks({ x, y, onComplete }: { x: number; y: number; onComplete: () => void }) {
  const particles = useMemo(() => {
    const result = [];
    const particleCount = 20;
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const velocity = 80 + Math.random() * 60;
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      result.push({
        id: i,
        angle,
        velocity,
        color,
        size: 6 + Math.random() * 6,
      });
    }
    return result;
  }, []);

  useState(() => {
    const timer = setTimeout(onComplete, 1000);
    return () => clearTimeout(timer);
  });

  return (
    <div className={styles.fireworksContainer}>
      {particles.map((p) => (
        <div
          key={p.id}
          className={styles.particle}
          style={{
            left: x,
            top: y,
            width: p.size,
            height: p.size,
            background: p.color,
            transform: `translate(${Math.cos(p.angle) * p.velocity}px, ${Math.sin(p.angle) * p.velocity}px)`,
            boxShadow: `0 0 ${p.size}px ${p.color}`,
          }}
        />
      ))}
      {/* Sparkle emojis */}
      {['✨', '🎉', '⭐', '🌟'].map((emoji, i) => (
        <span
          key={emoji}
          className={styles.sparkle}
          style={{
            left: x + (Math.random() - 0.5) * 100,
            top: y + (Math.random() - 0.5) * 100,
            animationDelay: `${i * 0.1}s`,
          }}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
}

// Draggable project chip - looks like a ticket
function ProjectChip({
  project,
  onDelete,
  onComplete,
  onEdit,
  isAdmin,
  showComplete = false,
  t,
}: {
  project: Project;
  onDelete: (id: number) => void;
  onComplete?: (id: number, x: number, y: number) => void;
  onEdit?: (project: Project) => void;
  isAdmin: boolean;
  showComplete?: boolean;
  t: TranslateFunction;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: project.id,
    disabled: !isAdmin,
  });

  const sizeColor = SIZE_COLORS[project.size] || SIZE_COLORS.m;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  } as React.CSSProperties;

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onComplete) {
      // Get click position for fireworks
      const rect = e.currentTarget.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      onComplete(project.id, x, y);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(project);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${styles.projectChip} ${isDragging ? styles.dragging : ''}`}
      {...attributes}
      {...(isAdmin ? listeners : {})}
    >
      <div className={styles.chipInner} style={{ borderColor: sizeColor }}>
        <span className={styles.sizeTag} style={{ background: sizeColor }}>
          {project.size.toUpperCase()}
        </span>
        <span className={styles.projectName}>{project.name}</span>
      </div>
      {isAdmin && (
        <div className={styles.chipActions}>
          {showComplete && onComplete && (
            <button
              className={`${styles.chipBtn} ${styles.completeBtn}`}
              onClick={handleComplete}
              title={t('complete')}
            >✓</button>
          )}
          {onEdit && (
            <button
              className={`${styles.chipBtn} ${styles.editBtn}`}
              onClick={handleEdit}
              title={t('edit')}
            >✎</button>
          )}
          <button
            className={`${styles.chipBtn} ${styles.deleteBtn}`}
            onClick={(e) => { e.stopPropagation(); onDelete(project.id); }}
            title={t('delete')}
          >×</button>
        </div>
      )}
    </div>
  );
}

// Ticket Booth for departments (Pixel Park style)
function WorkStation({
  department,
  projects,
  onComplete,
  onDelete,
  onEdit,
  isAdmin,
  t,
}: {
  department: Department;
  projects: Project[];
  onComplete: (id: number, x: number, y: number) => void;
  onDelete: (id: number) => void;
  onEdit: (project: Project) => void;
  isAdmin: boolean;
  t: TranslateFunction;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `station-${department.id}`,
  });

  const boothStyle = {
    '--dept-color': department.color || '#C75B5B',
  } as React.CSSProperties;

  return (
    <div className={styles.warpPipeWrapper}>
      <div className={styles.pipeLabel}>{department.name}</div>
      <div
        ref={setNodeRef}
        className={`${styles.warpPipe} ${isOver ? styles.pipeOver : ''}`}
        style={boothStyle}
      >
        <div className={styles.pipeBody}>
          <div className={styles.pipeContent}>
            {projects.map((p) => (
              <ProjectChip
                key={p.id}
                project={p}
                onDelete={onDelete}
                onComplete={onComplete}
                onEdit={onEdit}
                isAdmin={isAdmin}
                showComplete
                t={t}
              />
            ))}
            {projects.length === 0 && (
              <div className={styles.emptyPipe}>
                {isAdmin ? t('dropHere') : '—'}
              </div>
            )}
          </div>
        </div>
      </div>
      {projects.length > 0 && (
        <div className={styles.pipeBadge}>{projects.length}</div>
      )}
    </div>
  );
}

// Format date for display
function formatCompletedDate(dateString: string | null): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' });
}

// Ice Cream Cart for completed projects
function IceCreamCart({ projects, t }: { projects: Project[]; t: TranslateFunction }) {
  if (projects.length === 0) return null;

  return (
    <div className={styles.iceCreamCart}>
      <div className={styles.cartTop}>
        <div className={styles.umbrella}></div>
        <span className={styles.cartTitle}>{t('done')}</span>
      </div>
      <div className={styles.cartBody}>
        <div className={styles.cartProjects}>
          {projects.slice(0, 10).map((project) => (
            <div key={project.id} className={styles.completedChip}>
              <span className={styles.iceCreamIcon}>🍦</span>
              <div className={styles.completedInfo}>
                <span className={styles.completedName}>{project.name}</span>
                {project.completed_at && (
                  <span className={styles.completedDate}>{formatCompletedDate(project.completed_at)}</span>
                )}
              </div>
            </div>
          ))}
          {projects.length > 10 && (
            <div className={styles.moreProjects}>
              +{projects.length - 10} {t('moreProjects')}
            </div>
          )}
        </div>
      </div>
      <div className={styles.cartWheels}>
        <div className={styles.wheel}></div>
        <div className={styles.wheel}></div>
      </div>
    </div>
  );
}

interface ProjectBoardProps {
  pipelineProjects: Project[];
  assemblyProjects: Project[];
  completedProjects: Project[];
  departments: Department[];
  onReorderPipeline: (projectIds: number[]) => void;
  onStartProject: (projectId: number, departmentId: number) => void;
  onMoveProject: (projectId: number, departmentId: number) => void;
  onBackToPipeline: (projectId: number) => void;
  onCompleteProject: (projectId: number) => void;
  onDeleteProject: (projectId: number) => void;
  onEditProject: (projectId: number, name: string, description: string, size: ProjectSize) => void;
}

export function ProjectBoard({
  pipelineProjects,
  assemblyProjects,
  completedProjects,
  departments,
  onReorderPipeline,
  onStartProject,
  onMoveProject,
  onBackToPipeline,
  onCompleteProject,
  onDeleteProject,
  onEditProject,
}: ProjectBoardProps) {
  const { isAdmin } = useAuth();
  const { t } = useLanguage();
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [pipelineItems, setPipelineItems] = useState(pipelineProjects);
  const [searchQuery, setSearchQuery] = useState('');
  const [fireworks, setFireworks] = useState<{ id: number; x: number; y: number } | null>(null);
  const [balloons, setBalloons] = useState<{ id: number; x: number }[]>([]);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Handle project completion with fireworks
  const handleCompleteWithFireworks = useCallback((projectId: number, x: number, y: number) => {
    setFireworks({ id: Date.now(), x, y });
    onCompleteProject(projectId);
  }, [onCompleteProject]);

  const clearFireworks = useCallback(() => {
    setFireworks(null);
  }, []);

  // Add balloon when project starts
  const addBalloon = useCallback((x: number) => {
    const id = Date.now();
    setBalloons(prev => [...prev, { id, x }]);
  }, []);

  const removeBalloon = useCallback((id: number) => {
    setBalloons(prev => prev.filter(b => b.id !== id));
  }, []);

  // Handle project editing
  const handleOpenEdit = useCallback((project: Project) => {
    setEditingProject(project);
  }, []);

  const handleCloseEdit = useCallback(() => {
    setEditingProject(null);
  }, []);

  const handleSaveEdit = useCallback((name: string, description: string, size: ProjectSize) => {
    if (editingProject) {
      onEditProject(editingProject.id, name, description, size);
      setEditingProject(null);
    }
  }, [editingProject, onEditProject]);

  if (
    pipelineProjects.length !== pipelineItems.length ||
    pipelineProjects.some((p, i) => p.id !== pipelineItems[i]?.id)
  ) {
    setPipelineItems(pipelineProjects);
  }

  // Filter projects and departments based on search
  const filteredPipelineItems = useMemo(() => {
    if (!searchQuery.trim()) return pipelineItems;
    const query = searchQuery.toLowerCase();
    return pipelineItems.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.description?.toLowerCase().includes(query)
    );
  }, [pipelineItems, searchQuery]);

  const filteredAssemblyProjects = useMemo(() => {
    if (!searchQuery.trim()) return assemblyProjects;
    const query = searchQuery.toLowerCase();
    return assemblyProjects.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.description?.toLowerCase().includes(query)
    );
  }, [assemblyProjects, searchQuery]);

  const filteredDepartments = useMemo(() => {
    if (!searchQuery.trim()) return departments;
    const query = searchQuery.toLowerCase();
    // Show department if its name matches OR if it has matching projects
    return departments.filter(d =>
      d.name.toLowerCase().includes(query) ||
      assemblyProjects.some(p =>
        p.department_id === d.id &&
        (p.name.toLowerCase().includes(query) || p.description?.toLowerCase().includes(query))
      )
    );
  }, [departments, assemblyProjects, searchQuery]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const projectId = event.active.id as number;
    const project =
      pipelineProjects.find((p) => p.id === projectId) ||
      assemblyProjects.find((p) => p.id === projectId);
    setActiveProject(project || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveProject(null);

    if (!over || !isAdmin) return;

    const projectId = active.id as number;
    const overId = String(over.id);

    const isFromPipeline = pipelineProjects.some((p) => p.id === projectId);
    const isFromAssembly = assemblyProjects.some((p) => p.id === projectId);

    const isDroppingOnPipeline =
      overId === 'pipeline-zone' || pipelineProjects.some((p) => p.id === over.id);
    const isDroppingOnStation = overId.startsWith('station-');

    // Check if dropping on a project in another department
    const targetAssemblyProject = assemblyProjects.find((p) => p.id === over.id);
    const isDroppingOnAssemblyProject = !!targetAssemblyProject;

    if (isFromPipeline && isDroppingOnPipeline) {
      if (active.id !== over.id && typeof over.id === 'number') {
        const oldIndex = pipelineItems.findIndex((p) => p.id === active.id);
        const newIndex = pipelineItems.findIndex((p) => p.id === over.id);
        if (oldIndex !== -1 && newIndex !== -1) {
          const newItems = arrayMove(pipelineItems, oldIndex, newIndex);
          setPipelineItems(newItems);
          onReorderPipeline(newItems.map((p) => p.id));
        }
      }
    } else if (isFromPipeline && isDroppingOnStation) {
      const deptId = parseInt(overId.replace('station-', ''));
      // Trigger balloon animation
      const randomX = 100 + Math.random() * (window.innerWidth - 200);
      addBalloon(randomX);
      onStartProject(projectId, deptId);
    } else if (isFromPipeline && isDroppingOnAssemblyProject) {
      // Dropping pipeline project onto a project in a department
      const deptId = targetAssemblyProject.department_id;
      if (deptId) {
        const randomX = 100 + Math.random() * (window.innerWidth - 200);
        addBalloon(randomX);
        onStartProject(projectId, deptId);
      }
    } else if (isFromAssembly && isDroppingOnStation) {
      const deptId = parseInt(overId.replace('station-', ''));
      const currentDeptId = assemblyProjects.find((p) => p.id === projectId)?.department_id;
      if (deptId !== currentDeptId) {
        onMoveProject(projectId, deptId);
      }
    } else if (isFromAssembly && isDroppingOnAssemblyProject) {
      // Dropping assembly project onto another project in a different department
      const deptId = targetAssemblyProject.department_id;
      const currentDeptId = assemblyProjects.find((p) => p.id === projectId)?.department_id;
      if (deptId && deptId !== currentDeptId) {
        onMoveProject(projectId, deptId);
      }
    } else if (isFromAssembly && isDroppingOnPipeline) {
      onBackToPipeline(projectId);
    }
  };

  const getProjectsForDepartment = (deptId: number) =>
    filteredAssemblyProjects.filter((p) => p.department_id === deptId);

  const { setNodeRef: setPipelineRef, isOver: isPipelineOver } = useDroppable({
    id: 'pipeline-zone',
  });

  const boardContent = (
    <div className={styles.board}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>{t('boardTitle')}</h1>
        <div className={styles.searchBox}>
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
          {searchQuery && (
            <button
              className={styles.clearSearch}
              onClick={() => setSearchQuery('')}
            >×</button>
          )}
        </div>
      </div>

      {/* Department Ticket Booths */}
      <div className={styles.pipesSection}>
        {filteredDepartments.map((dept) => (
          <WorkStation
            key={dept.id}
            department={dept}
            projects={getProjectsForDepartment(dept.id)}
            onComplete={handleCompleteWithFireworks}
            onDelete={onDeleteProject}
            onEdit={handleOpenEdit}
            isAdmin={isAdmin}
            t={t}
          />
        ))}
      </div>

      {/* Main Pipeline - Snake pattern */}
      <div className={styles.mainPipeline}>
        <div className={styles.pipelineTitle}>{t('queue')}</div>
        <div
          ref={setPipelineRef}
          className={`${styles.snakePipe} ${isPipelineOver ? styles.snakePipeOver : ''}`}
        >
          {/* SVG Snake pipe background */}
          <svg className={styles.snakeSvg} viewBox="0 0 800 120" preserveAspectRatio="none">
            <defs>
              <linearGradient id="copperGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#8B5A2B" />
                <stop offset="25%" stopColor="#CD853F" />
                <stop offset="50%" stopColor="#DEB887" />
                <stop offset="75%" stopColor="#CD853F" />
                <stop offset="100%" stopColor="#8B4513" />
              </linearGradient>
            </defs>
            {/* Pipe outline */}
            <path
              d="M 0 60 L 800 60"
              fill="none"
              stroke="#4a3520"
              strokeWidth="52"
              strokeLinecap="round"
            />
            {/* Pipe fill */}
            <path
              d="M 0 60 L 800 60"
              fill="none"
              stroke="url(#copperGradient)"
              strokeWidth="44"
              strokeLinecap="round"
            />
            {/* Pipe joints */}
            {[100, 250, 400, 550, 700].map((x) => (
              <g key={x}>
                <rect x={x - 8} y="30" width="16" height="60" fill="#4a3520" />
                <rect x={x - 6} y="32" width="12" height="56" fill="#8B5A2B" />
              </g>
            ))}
          </svg>

          {/* Projects container inside the pipe */}
          <div className={styles.pipelineProjects}>
            {isAdmin ? (
              <SortableContext items={filteredPipelineItems.map((p) => p.id)} strategy={horizontalListSortingStrategy}>
                {filteredPipelineItems.map((project) => (
                  <ProjectChip
                    key={project.id}
                    project={project}
                    onDelete={onDeleteProject}
                    onEdit={handleOpenEdit}
                    isAdmin={isAdmin}
                    t={t}
                  />
                ))}
              </SortableContext>
            ) : (
              filteredPipelineItems.map((project) => (
                <ProjectChip
                  key={project.id}
                  project={project}
                  onDelete={onDeleteProject}
                  isAdmin={false}
                  t={t}
                />
              ))
            )}
            {filteredPipelineItems.length === 0 && (
              <span className={styles.emptyText}>
                {searchQuery ? t('noResults') : t('emptyQueue')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Ice Cream Cart for completed projects */}
      <IceCreamCart projects={completedProjects} t={t} />

      {/* Edit Project Modal */}
      {editingProject && (
        <ProjectForm
          isOpen={!!editingProject}
          onClose={handleCloseEdit}
          onSubmit={handleSaveEdit}
          initialName={editingProject.name}
          initialDescription={editingProject.description || ''}
          initialSize={editingProject.size}
          isEditMode
        />
      )}
    </div>
  );

  if (!isAdmin) {
    return (
      <>
        {boardContent}
        {fireworks && (
          <Fireworks x={fireworks.x} y={fireworks.y} onComplete={clearFireworks} />
        )}
        {balloons.map(balloon => (
          <FloatingBalloon key={balloon.id} x={balloon.x} onComplete={() => removeBalloon(balloon.id)} />
        ))}
      </>
    );
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {boardContent}
        <DragOverlay>
          {activeProject && (
            <div className={styles.dragOverlay}>{activeProject.name}</div>
          )}
        </DragOverlay>
      </DndContext>
      {fireworks && (
        <Fireworks x={fireworks.x} y={fireworks.y} onComplete={clearFireworks} />
      )}
      {balloons.map(balloon => (
        <FloatingBalloon key={balloon.id} x={balloon.x} onComplete={() => removeBalloon(balloon.id)} />
      ))}
    </>
  );
}
