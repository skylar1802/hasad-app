import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect, useState, lazy, Suspense } from 'react';
import BottomNav from './components/Layout/BottomNav';
import Home from './pages/Home';
import Habits from './pages/Habits';
import Fitness from './pages/Fitness';
import Journey from './pages/Journey';
import Battle from './pages/Battle';
import Dashboard from './pages/Dashboard';
import Onboarding from './pages/Onboarding';
import Settings from './pages/Settings';
// Lazy so the Claude SDK only loads when the coach is opened.
const Coach = lazy(() => import('./pages/Coach'));
import { seedDatabase } from './db/seed';
import { useSettingsStore } from './stores/settingsStore';
import './i18n';

export default function App() {
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const theme = useSettingsStore((s) => s.theme);
  const onboardingCompleted = useSettingsStore((s) => s.onboardingCompleted);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    seedDatabase().then(() => loadSettings()).then(() => setHydrated(true));
  }, [loadSettings]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else if (theme === 'light') root.classList.remove('dark');
    else {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      root.classList.toggle('dark', mq.matches);
    }
  }, [theme]);

  if (!hydrated) return null;
  if (!onboardingCompleted) return <Onboarding />;

  return (
    <BrowserRouter basename="/hasad-app">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/habits" element={<Habits />} />
        <Route path="/fitness" element={<Fitness />} />
        <Route path="/journey" element={<Journey />} />
        <Route path="/journey/battle" element={<Battle />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/coach" element={<Suspense fallback={null}><Coach /></Suspense>} />
      </Routes>
      <BottomNav />
    </BrowserRouter>
  );
}
