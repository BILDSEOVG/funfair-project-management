import { useState, type FormEvent } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useLanguage } from '../../contexts/LanguageContext';
import type { Department } from '../../types';
import styles from './Admin.module.css';

const COLORS = [
  '#9333EA', // Purple (AS-Tech)
  '#3B82F6', // Blue
  '#E5E5E5', // White/Gray
  '#8B4513', // Brown
  '#EC4899', // Pink
  '#F59E0B', // Amber
  '#10B981', // Green
  '#EF4444', // Red
  '#6366F1', // Indigo
  '#14B8A6', // Teal
];

interface DepartmentItemProps {
  department: Department;
  onDelete: (id: number) => void;
  onEdit: (department: Department) => void;
}

function DepartmentItem({ department, onDelete, onEdit }: DepartmentItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: department.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className={styles.departmentItem} {...attributes}>
      <div className={styles.departmentDragHandle} {...listeners}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <circle cx="4" cy="4" r="1.5" />
          <circle cx="12" cy="4" r="1.5" />
          <circle cx="4" cy="8" r="1.5" />
          <circle cx="12" cy="8" r="1.5" />
          <circle cx="4" cy="12" r="1.5" />
          <circle cx="12" cy="12" r="1.5" />
        </svg>
      </div>
      <div
        className={styles.departmentColor}
        style={{ backgroundColor: department.color }}
      />
      <span className={styles.departmentName}>{department.name}</span>
      <Button
        size="small"
        variant="secondary"
        onClick={() => onEdit(department)}
      >
        Edit
      </Button>
      <Button
        size="small"
        variant="danger"
        onClick={() => onDelete(department.id)}
      >
        X
      </Button>
    </div>
  );
}

interface DepartmentManagerProps {
  isOpen: boolean;
  onClose: () => void;
  departments: Department[];
  onAdd: (name: string, color: string) => void;
  onUpdate: (id: number, name: string, color: string) => void;
  onReorder: (departmentIds: number[]) => void;
  onDelete: (id: number) => void;
}

export function DepartmentManager({
  isOpen,
  onClose,
  departments,
  onAdd,
  onUpdate,
  onReorder,
  onDelete,
}: DepartmentManagerProps) {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [items, setItems] = useState(departments);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');

  // Sync items when departments change from outside
  if (departments.length !== items.length || departments.some((d, i) => d.id !== items[i]?.id)) {
    setItems(departments);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((d) => d.id === active.id);
      const newIndex = items.findIndex((d) => d.id === over.id);
      const newItems = arrayMove(items, oldIndex, newIndex);
      setItems(newItems);
      onReorder(newItems.map((d) => d.id));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd(name.trim(), color);
      setName('');
      setColor(COLORS[(COLORS.indexOf(color) + 1) % COLORS.length]);
    }
  };

  const handleEdit = (department: Department) => {
    setEditingDept(department);
    setEditName(department.name);
    setEditColor(department.color);
  };

  const handleSaveEdit = () => {
    if (editingDept && editName.trim()) {
      onUpdate(editingDept.id, editName.trim(), editColor);
      setEditingDept(null);
      setEditName('');
      setEditColor('');
    }
  };

  const handleCancelEdit = () => {
    setEditingDept(null);
    setEditName('');
    setEditColor('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('manageDepartmentsTitle')}>
      <div className={styles.departmentManager}>
        {/* Add new department form */}
        <form onSubmit={handleSubmit} className={styles.addDepartmentForm}>
          <div className={styles.formGroup}>
            <label className={styles.label}>{t('newDepartment')}</label>
            <div className={styles.formRow}>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.input}
                placeholder={t('departmentNamePlaceholder')}
              />
              <Button type="submit" disabled={!name.trim()}>
                +
              </Button>
            </div>
            <div className={styles.colorPicker}>
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`${styles.colorOption} ${color === c ? styles.colorSelected : ''}`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>
        </form>

        {/* Edit department modal */}
        {editingDept && (
          <div className={styles.editSection}>
            <div className={styles.formGroup}>
              <label className={styles.label}>{t('editDepartment')}</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className={styles.input}
                placeholder={t('departmentNamePlaceholder')}
                autoFocus
              />
              <div className={styles.colorPicker}>
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`${styles.colorOption} ${editColor === c ? styles.colorSelected : ''}`}
                    style={{ backgroundColor: c }}
                    onClick={() => setEditColor(c)}
                  />
                ))}
              </div>
              <div className={styles.formActions}>
                <Button variant="secondary" onClick={handleCancelEdit}>
                  {t('cancel')}
                </Button>
                <Button onClick={handleSaveEdit} disabled={!editName.trim()}>
                  {t('save')}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Department list */}
        <div className={styles.departmentList}>
          <h4 className={styles.listTitle}>
            {t('departmentsDragHint')}
          </h4>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={items.map((d) => d.id)}
              strategy={verticalListSortingStrategy}
            >
              {items.map((department) => (
                <DepartmentItem
                  key={department.id}
                  department={department}
                  onDelete={onDelete}
                  onEdit={handleEdit}
                />
              ))}
            </SortableContext>
          </DndContext>
          {items.length === 0 && (
            <p className={styles.emptyList}>{t('noDepartments')}</p>
          )}
        </div>
      </div>
    </Modal>
  );
}
