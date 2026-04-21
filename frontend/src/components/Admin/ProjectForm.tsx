import { useState, useEffect, type FormEvent } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ProjectSize } from '../../types';
import styles from './Admin.module.css';

const SIZES: { value: ProjectSize; label: string; color: string }[] = [
  { value: 'xs', label: 'XS', color: '#4caf50' },
  { value: 's', label: 'S', color: '#8bc34a' },
  { value: 'm', label: 'M', color: '#ffeb3b' },
  { value: 'l', label: 'L', color: '#ff9800' },
  { value: 'xl', label: 'XL', color: '#ff5722' },
  { value: 'xxl', label: 'XXL', color: '#f44336' },
];

interface ProjectFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, description: string, size: ProjectSize) => void;
  initialName?: string;
  initialDescription?: string;
  initialSize?: ProjectSize;
  isEditMode?: boolean;
}

export function ProjectForm({
  isOpen,
  onClose,
  onSubmit,
  initialName = '',
  initialDescription = '',
  initialSize = 'm',
  isEditMode = false,
}: ProjectFormProps) {
  const { t } = useLanguage();
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [size, setSize] = useState<ProjectSize>(initialSize);
  const [isLoading, setIsLoading] = useState(false);

  // Reset form when initial values change (for edit mode)
  useEffect(() => {
    setName(initialName);
    setDescription(initialDescription);
    setSize(initialSize);
  }, [initialName, initialDescription, initialSize, isOpen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await onSubmit(name, description, size);
      if (!isEditMode) {
        setName('');
        setDescription('');
        setSize('m');
      }
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setName(initialName);
    setDescription(initialDescription);
    setSize(initialSize);
    onClose();
  };

  const title = isEditMode ? t('editProject') : t('newProject');

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title}>
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="projectName" className={styles.label}>
            {t('projectName')}
          </label>
          <input
            id="projectName"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={styles.input}
            placeholder={t('projectNamePlaceholder')}
            autoFocus
            required
          />
        </div>
        <div className={styles.formGroup}>
          <label htmlFor="projectDescription" className={styles.label}>
            {t('description')}
          </label>
          <textarea
            id="projectDescription"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={styles.textarea}
            placeholder={t('descriptionPlaceholder')}
            rows={2}
          />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.label}>{t('size')}</label>
          <div className={styles.sizeSelector}>
            {SIZES.map((s) => (
              <button
                key={s.value}
                type="button"
                className={`${styles.sizeOption} ${size === s.value ? styles.sizeSelected : ''}`}
                style={{
                  '--size-color': s.color,
                  borderColor: size === s.value ? '#1a1a1a' : s.color,
                  background: size === s.value ? s.color : 'transparent',
                } as React.CSSProperties}
                onClick={() => setSize(s.value)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.formActions}>
          <Button type="button" variant="secondary" onClick={handleClose}>
            {t('cancel')}
          </Button>
          <Button type="submit" disabled={isLoading || !name.trim()}>
            {isEditMode ? t('save') : t('create')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
