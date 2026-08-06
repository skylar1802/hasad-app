import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { db } from '../../db/database';
import { seedDatabase } from '../../db/seed';
import { useSettingsStore } from '../settingsStore';
import { usePunishmentStore } from '../punishmentStore';
import { PUNISHMENT_DATA } from '../../utils/punishmentData';

// Builds an "HH:MM" wall-clock label offset from now, so deadline-dependent
// tests stay correct no matter when the suite actually runs (same convention
// as timeManager.test.js, but via minute-precision Date arithmetic so it also
// handles hour rollover).
function timeLabel(offsetMinutes) {
  const d = new Date(Date.now() + offsetMinutes * 60000);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
const pastDeadline = () => timeLabel(-5);
const futureDeadline = () => timeLabel(60);

const baseTask = {
  recurrence: 'daily',
  recurrenceDays: [],
  priority: 'urgent',
  estimatedMinutes: 20,
  createdAt: new Date().toISOString(),
};

describe('punishmentStore', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await seedDatabase();
    usePunishmentStore.setState({ pending: [], completed: [] });
    useSettingsStore.setState({
      difficulty: 'beginner',
      language: 'ar',
      theme: 'system',
      onboardingCompleted: false,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('loadPunishments', () => {
    it('splits punishments into pending and completed by status', async () => {
      await db.punishments.add({
        taskId: 1, type: 'exercise', name: 'سكوات', nameEn: 'Squats', description: 'سكوات',
        count: null, isTime: false, durationSeconds: 30,
        status: 'pending', assignedAt: new Date().toISOString(), completedAt: null,
      });
      await db.punishments.add({
        taskId: 1, type: 'exercise', name: 'ضغط', nameEn: 'Push-ups', description: 'ضغط',
        count: null, isTime: false, durationSeconds: 24,
        status: 'completed', assignedAt: new Date().toISOString(), completedAt: new Date().toISOString(),
      });

      await usePunishmentStore.getState().loadPunishments();

      expect(usePunishmentStore.getState().pending.length).toBe(1);
      expect(usePunishmentStore.getState().pending[0].name).toBe('سكوات');
      expect(usePunishmentStore.getState().completed.length).toBe(1);
      expect(usePunishmentStore.getState().completed[0].name).toBe('ضغط');
    });
  });

  describe('checkMissedTasks', () => {
    it('assigns a pending punishment for a task past its deadline with no completion', async () => {
      const taskId = await db.tasks.add({ ...baseTask, name: 'تمرين الصباح', categoryId: 1, deadline: pastDeadline() });

      await usePunishmentStore.getState().checkMissedTasks();

      const stored = await db.punishments.where('taskId').equals(taskId).toArray();
      expect(stored.length).toBe(1);
      expect(stored[0].status).toBe('pending');
      expect(stored[0].durationSeconds).toBeGreaterThan(0);
      expect(PUNISHMENT_DATA.sports.some((p) => p.name === stored[0].name)).toBe(true);

      const pending = usePunishmentStore.getState().pending;
      expect(pending.some((p) => p.taskId === taskId)).toBe(true);
    });

    it('does not assign a punishment when the deadline has not passed yet', async () => {
      const taskId = await db.tasks.add({ ...baseTask, name: 'مهمة لاحقة', categoryId: 1, deadline: futureDeadline() });

      await usePunishmentStore.getState().checkMissedTasks();

      const stored = await db.punishments.where('taskId').equals(taskId).toArray();
      expect(stored.length).toBe(0);
    });

    it('does not assign a punishment for a task already completed today', async () => {
      const taskId = await db.tasks.add({ ...baseTask, name: 'مهمة منجزة', categoryId: 1, deadline: pastDeadline() });
      await db.taskCompletions.add({ taskId, completedAt: new Date().toISOString(), actualMinutes: 15 });

      await usePunishmentStore.getState().checkMissedTasks();

      const stored = await db.punishments.where('taskId').equals(taskId).toArray();
      expect(stored.length).toBe(0);
    });

    it('does not assign a duplicate punishment on a repeated check the same day', async () => {
      const taskId = await db.tasks.add({ ...baseTask, name: 'تمرين متكرر', categoryId: 1, deadline: pastDeadline() });

      await usePunishmentStore.getState().checkMissedTasks();
      await usePunishmentStore.getState().checkMissedTasks();

      const stored = await db.punishments.where('taskId').equals(taskId).toArray();
      expect(stored.length).toBe(1);
    });

    it('maps a missed worship-category task to a punishment from the worship pool', async () => {
      const taskId = await db.tasks.add({ ...baseTask, name: 'صلاة الضحى', categoryId: 2, deadline: pastDeadline() });

      await usePunishmentStore.getState().checkMissedTasks();

      const stored = await db.punishments.where('taskId').equals(taskId).toArray();
      expect(stored.length).toBe(1);
      expect(PUNISHMENT_DATA.worship.some((p) => p.name === stored[0].name)).toBe(true);
    });

    it('falls back to the sports pool when a task has no matching category', async () => {
      const taskId = await db.tasks.add({ ...baseTask, name: 'مهمة بلا فئة', categoryId: 9999, deadline: pastDeadline() });

      await usePunishmentStore.getState().checkMissedTasks();

      const stored = await db.punishments.where('taskId').equals(taskId).toArray();
      expect(stored.length).toBe(1);
      expect(PUNISHMENT_DATA.sports.some((p) => p.name === stored[0].name)).toBe(true);
    });

    it('reads the configured difficulty level from settings when scaling the punishment', async () => {
      vi.spyOn(Math, 'random').mockReturnValue(0);
      useSettingsStore.setState({ difficulty: 'advanced' });

      const taskId = await db.tasks.add({ ...baseTask, name: 'تمرين متقدم', categoryId: 1, deadline: pastDeadline() });
      await usePunishmentStore.getState().checkMissedTasks();

      const [stored] = await db.punishments.where('taskId').equals(taskId).toArray();
      // Math.random -> 0 always selects pool[0] (سكوات/Squats): base.advanced 30 * secondsPer 3 = 90
      expect(stored.name).toBe('سكوات');
      expect(stored.durationSeconds).toBe(90);
    });

    it('escalates the punishment duration when the task has been missed before', async () => {
      vi.spyOn(Math, 'random').mockReturnValue(0);

      const taskId = await db.tasks.add({ ...baseTask, name: 'تمرين متكرر التقصير', categoryId: 1, deadline: pastDeadline() });
      // Simulate one prior, already-resolved miss for this task so pastMisses = 1 -> missCount = 2.
      await db.punishments.add({
        taskId, type: 'exercise', name: 'placeholder', nameEn: 'placeholder', description: 'placeholder',
        count: null, isTime: false, durationSeconds: 1,
        status: 'completed', assignedAt: '2020-01-01T00:00:00.000Z', completedAt: '2020-01-01T00:05:00.000Z',
      });

      await usePunishmentStore.getState().checkMissedTasks();

      const all = await db.punishments.where('taskId').equals(taskId).toArray();
      const stored = all.find((p) => p.status === 'pending');
      expect(stored).toBeDefined();
      // pool[0] سكوات beginner base 10 * secondsPer 3 = 30 at missCount 1; escalated to missCount 2 -> x1.5 -> 45
      expect(stored.name).toBe('سكوات');
      expect(stored.durationSeconds).toBe(45);
    });
  });

  describe('completePunishment', () => {
    it('marks a pending punishment completed and moves it out of pending', async () => {
      const id = await db.punishments.add({
        taskId: 1, type: 'exercise', name: 'بلانك', nameEn: 'Plank', description: 'بلانك',
        count: null, isTime: true, durationSeconds: 20,
        status: 'pending', assignedAt: new Date().toISOString(), completedAt: null,
      });
      await usePunishmentStore.getState().loadPunishments();
      expect(usePunishmentStore.getState().pending.length).toBe(1);

      await usePunishmentStore.getState().completePunishment(id);

      const stored = await db.punishments.get(id);
      expect(stored.status).toBe('completed');
      expect(stored.completedAt).not.toBeNull();

      expect(usePunishmentStore.getState().pending.length).toBe(0);
      expect(usePunishmentStore.getState().completed.length).toBe(1);
      expect(usePunishmentStore.getState().completed[0].id).toBe(id);
    });
  });
});
