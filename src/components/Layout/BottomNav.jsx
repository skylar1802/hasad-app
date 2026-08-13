import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const tabs = [
  { path: '/', icon: '🏠', key: 'home' },
  { path: '/habits', icon: '✅', key: 'habits' },
  { path: '/fitness', icon: '💪', key: 'fitness' },
  { path: '/journey', icon: '⚔️', key: 'journey' },
  { path: '/dashboard', icon: '📊', key: 'dashboard' },
];

export default function BottomNav() {
  const { t } = useTranslation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800 flex justify-around items-center h-16 z-50">
      {tabs.map((tab) => (
        <NavLink
          key={tab.path}
          to={tab.path}
          end={tab.path === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 text-xs transition-colors ${
              isActive
                ? 'text-amber-600 dark:text-amber-400 font-bold'
                : 'text-gray-500 dark:text-gray-400'
            }`
          }
        >
          <span className="text-xl">{tab.icon}</span>
          <span>{t(`nav.${tab.key}`)}</span>
        </NavLink>
      ))}
    </nav>
  );
}
