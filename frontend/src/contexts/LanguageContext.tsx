import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

type Language = 'de' | 'en';

const translations = {
  de: {
    // Header
    appTitle: 'Unsere KI-Projekte',
    admin: 'Admin',
    adminLogin: 'Admin Login',
    logout: 'Abmelden',
    
    // Admin Panel
    addProject: 'Projekt hinzufügen',
    manageDepartments: 'Abteilungen verwalten',
    
    // Project Form
    newProject: 'Neues Projekt',
    editProject: 'Projekt bearbeiten',
    projectName: 'Projektname',
    projectNamePlaceholder: 'Name eingeben',
    description: 'Beschreibung',
    descriptionPlaceholder: 'Optionale Beschreibung',
    size: 'Größe',
    cancel: 'Abbrechen',
    save: 'Speichern',
    create: 'Erstellen',
    
    // Department Manager
    manageDepartmentsTitle: 'Abteilungen verwalten',
    newDepartment: 'Neue Abteilung',
    departmentNamePlaceholder: 'Name eingeben',
    editDepartment: 'Abteilung bearbeiten',
    departmentsDragHint: 'Abteilungen (ziehen zum Sortieren)',
    noDepartments: 'Noch keine Abteilungen',
    
    // Project Board
    boardTitle: 'KI-PROJEKT PARK',
    searchPlaceholder: 'Suchen...',
    queue: 'WARTESCHLANGE',
    done: 'FERTIG!',
    emptyQueue: 'Warteschlange leer',
    noResults: 'Keine Treffer',
    dropHere: 'Hier ablegen',
    moreProjects: 'mehr',
    
    // Actions
    delete: 'Löschen',
    edit: 'Bearbeiten',
    complete: 'Erledigt',
    confirmDelete: 'Wirklich löschen?',
    confirmDeleteDepartment: 'Diese Abteilung wirklich löschen?',
    
    // Toast messages
    projectCompleted: 'erledigt',
    projectDeleted: 'gelöscht',
    undo: 'Rückgängig',
    
    // Login
    password: 'Passwort',
    login: 'Anmelden',
    invalidPassword: 'Ungültiges Passwort',
    
    // Keyboard shortcuts
    shortcutsHint: 'Tastenkürzel: N = Neues Projekt',
    
    // Footer
    footerText: 'Unsere KI-Projekte',
    
    // Loading
    loading: 'Laden...',
  },
  en: {
    // Header
    appTitle: 'Our AI Projects',
    admin: 'Admin',
    adminLogin: 'Admin Login',
    logout: 'Logout',
    
    // Admin Panel
    addProject: 'Add Project',
    manageDepartments: 'Manage Departments',
    
    // Project Form
    newProject: 'New Project',
    editProject: 'Edit Project',
    projectName: 'Project Name',
    projectNamePlaceholder: 'Enter name',
    description: 'Description',
    descriptionPlaceholder: 'Optional description',
    size: 'Size',
    cancel: 'Cancel',
    save: 'Save',
    create: 'Create',
    
    // Department Manager
    manageDepartmentsTitle: 'Manage Departments',
    newDepartment: 'New Department',
    departmentNamePlaceholder: 'Enter name',
    editDepartment: 'Edit Department',
    departmentsDragHint: 'Departments (drag to reorder)',
    noDepartments: 'No departments yet',
    
    // Project Board
    boardTitle: 'AI PROJECT PARK',
    searchPlaceholder: 'Search...',
    queue: 'QUEUE',
    done: 'DONE!',
    emptyQueue: 'Queue empty',
    noResults: 'No results',
    dropHere: 'Drop here',
    moreProjects: 'more',
    
    // Actions
    delete: 'Delete',
    edit: 'Edit',
    complete: 'Complete',
    confirmDelete: 'Really delete?',
    confirmDeleteDepartment: 'Really delete this department?',
    
    // Toast messages
    projectCompleted: 'completed',
    projectDeleted: 'deleted',
    undo: 'Undo',
    
    // Login
    password: 'Password',
    login: 'Login',
    invalidPassword: 'Invalid password',
    
    // Keyboard shortcuts
    shortcutsHint: 'Shortcuts: N = New Project',
    
    // Footer
    footerText: 'Our AI Projects',
    
    // Loading
    loading: 'Loading...',
  },
} as const;

export type TranslationKey = keyof typeof translations.de;
export type TranslateFunction = (key: TranslationKey) => string;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved === 'en' || saved === 'de') ? saved : 'de';
  });

  const handleSetLanguage = useCallback((lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  }, []);

  const t = useCallback((key: TranslationKey): string => {
    return translations[language][key] || key;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
