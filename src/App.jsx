import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import BottomNav from './components/Layout/BottomNav';
import Home from './pages/Home';
import Tasks from './pages/Tasks';
import Punishments from './pages/Punishments';
import City from './pages/City';
import Stats from './pages/Stats';
import Onboarding from './pages/Onboarding';
import Settings from './pages/Settings';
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
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/punishments" element={<Punishments />} />
        <Route path="/city" element={<City />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
      <BottomNav />
    </BrowserRouter>
  );
}
