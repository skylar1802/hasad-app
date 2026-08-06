import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function PageLayout({ title, children }) {
  const { t } = useTranslation();
  const location = useLocation();

  return (
    <div className="pb-20 min-h-screen bg-gray-50 dark:bg-gray-950">
      {title && (
        <header className="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">{title}</h1>
          {location.pathname !== '/settings' && (
            <Link
              to="/settings"
              aria-label={t('settings.title')}
              className="text-xl text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
            >
              ⚙️
            </Link>
          )}
        </header>
      )}
      <main className="px-4 py-4">{children}</main>
    </div>
  );
}
