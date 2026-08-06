import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PageLayout from '../components/Layout/PageLayout';
import TaskCard from '../components/Task/TaskCard';
import TaskForm from '../components/Task/TaskForm';
import Modal from '../components/Common/Modal';
import { useTaskStore } from '../stores/taskStore';

export default function Tasks() {
  const { t } = useTranslation();
  const { tasks, categories, loadTasks, loadCategories, addTask, updateTask, deleteTask } = useTaskStore();
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => { loadTasks(); loadCategories(); }, [loadTasks, loadCategories]);

  const handleSubmit = async (data) => {
    if (editingTask) await updateTask(editingTask.id, data);
    else await addTask(data);
    await loadTasks();
    setEditingTask(null);
  };

  const handleEdit = (task) => { setEditingTask(task); setFormOpen(true); };
  const handleDelete = async (id) => { await deleteTask(id); await loadTasks(); };

  return (
    <PageLayout title={t('nav.tasks')}>
      <div className="flex flex-col gap-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onEdit={handleEdit} onDelete={handleDelete} />
        ))}
        {tasks.length === 0 && (
          <p className="text-center text-gray-400 dark:text-gray-500 py-12 text-sm">{t('tasks.add')}</p>
        )}
      </div>

      <button
        onClick={() => { setEditingTask(null); setFormOpen(true); }}
        className="fixed bottom-20 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-2xl shadow-lg z-40 transition-colors"
      >
        +
      </button>

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditingTask(null); }} title={editingTask ? t('tasks.edit') : t('tasks.add')}>
        <TaskForm task={editingTask} onSubmit={handleSubmit} onClose={() => { setFormOpen(false); setEditingTask(null); }} />
      </Modal>
    </PageLayout>
  );
}
