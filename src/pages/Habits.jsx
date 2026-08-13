import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PageLayout from '../components/Layout/PageLayout';
import HabitCard from '../components/Habits/HabitCard';
import HabitForm from '../components/Habits/HabitForm';
import Modal from '../components/Common/Modal';
import Heatmap from '../components/Habits/Heatmap';
import { useHabitStore } from '../stores/habitStore';
import { useStreakStore } from '../stores/streakStore';

export default function Habits() {
  const { t } = useTranslation();
  const { habits, loadHabits, loadCategories, addHabit, updateHabit, deleteHabit } = useHabitStore();
  const loadStreaks = useStreakStore((s) => s.loadStreaks);
  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);

  useEffect(() => {
    loadHabits();
    loadCategories();
    loadStreaks();
  }, [loadHabits, loadCategories, loadStreaks]);

  const handleSubmit = async (data) => {
    if (editingHabit) await updateHabit(editingHabit.id, data);
    else await addHabit(data);
    await loadHabits();
    setEditingHabit(null);
  };

  const handleEdit = (habit) => { setEditingHabit(habit); setFormOpen(true); };
  const handleDelete = async (id) => { await deleteHabit(id); await loadHabits(); };

  return (
    <PageLayout title={t('nav.habits')}>
      <Heatmap habits={habits} />

      <div className="flex flex-col gap-3 mt-4">
        {habits.map((habit) => (
          <HabitCard key={habit.id} habit={habit} onEdit={handleEdit} onDelete={handleDelete} />
        ))}
        {habits.length === 0 && (
          <p className="text-center text-gray-400 dark:text-gray-500 py-12 text-sm">{t('habits.empty')}</p>
        )}
      </div>

      <button
        onClick={() => { setEditingHabit(null); setFormOpen(true); }}
        className="fixed bottom-20 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-2xl shadow-lg z-40 transition-colors"
      >
        +
      </button>

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditingHabit(null); }} title={editingHabit ? t('habits.edit') : t('habits.add')}>
        <HabitForm habit={editingHabit} onSubmit={handleSubmit} onClose={() => { setFormOpen(false); setEditingHabit(null); }} />
      </Modal>
    </PageLayout>
  );
}
