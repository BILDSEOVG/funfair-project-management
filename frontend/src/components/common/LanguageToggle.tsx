import { useLanguage } from '../../contexts/LanguageContext';
import styles from './LanguageToggle.module.css';

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className={styles.toggle}>
      <button
        className={`${styles.flag} ${language === 'de' ? styles.active : ''}`}
        onClick={() => setLanguage('de')}
        title="Deutsch"
      >
        <span className={styles.flagIcon}>🇩🇪</span>
      </button>
      <button
        className={`${styles.flag} ${language === 'en' ? styles.active : ''}`}
        onClick={() => setLanguage('en')}
        title="English"
      >
        <span className={styles.flagIcon}>🇬🇧</span>
      </button>
    </div>
  );
}
