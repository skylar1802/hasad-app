import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../db/database';
import { seedDatabase } from '../../db/seed';
import { useTaskStore } from '../taskStore';

describe('taskStore', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await seedDatabase();
    useTaskStore.setState({ tasks: [], categories: [] });
  });

  it('loads default categories', async () => {
    await useTaskStore.getState().loadCategories();
    const cats = useTaskStore.getState().categories;
    expect(cats.length).toBe(10);
    expect(cats[0].name).toBe('رياضة');
  });

  it('adds a task and retrieves it', async () => {
    await useTaskStore.getState().addTask({
      name: 'تمرين صباحي',
      categoryId: 1,
      recurrence: 'daily',
      recurrenceDays: [],
      priority: 'urgent',
      estimatedMinutes: 30,
      deadline: '07:00',
    });
    await useTaskStore.getState().loadTasks();
    const tasks = useTaskStore.getState().tasks;
    expect(tasks.length).toBe(1);
    expect(tasks[0].name).toBe('تمرين صباحي');
  });

  it('updates a task, including when the changes object carries the full row (as TaskForm passes it on edit)', async () => {
    await useTaskStore.getState().addTask({
      name: 'مهمة قديمة',
      categoryId: 1,
      recurrence: 'daily',
      recurrenceDays: [],
      priority: 'flexible',
      estimatedMinutes: 15,
      deadline: '23:59',
    });
    await useTaskStore.getState().loadTasks();
    const original = useTaskStore.getState().tasks[0];

    // TaskForm's edit mode does `setForm({ ...task })`, so the object handed
    // to updateTask includes the row's own id/createdAt, not just the diff.
    await useTaskStore.getState().updateTask(original.id, { ...original, name: 'مهمة محدثة', priority: 'urgent' });
    await useTaskStore.getState().loadTasks();
    const tasks = useTaskStore.getState().tasks;

    expect(tasks.length).toBe(1);
    expect(tasks[0].id).toBe(original.id);
    expect(tasks[0].name).toBe('مهمة محدثة');
    expect(tasks[0].priority).toBe('urgent');
  });

  it('deletes a task', async () => {
    await useTaskStore.getState().addTask({
      name: 'مهمة للحذف',
      categoryId: 1,
      recurrence: 'daily',
      recurrenceDays: [],
      priority: 'flexible',
      estimatedMinutes: 15,
      deadline: '23:59',
    });
    await useTaskStore.getState().loadTasks();
    const id = useTaskStore.getState().tasks[0].id;
    await useTaskStore.getState().deleteTask(id);
    await useTaskStore.getState().loadTasks();
    expect(useTaskStore.getState().tasks.length).toBe(0);
  });
});
