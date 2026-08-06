import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { db } from '../../db/database';
import { seedDatabase } from '../../db/seed';
import { useTaskStore } from '../../stores/taskStore';
import { useTodayTasks } from '../useTodayTasks';

const baseTask = {
  categoryId: 1,
  recurrenceDays: [],
  estimatedMinutes: 10,
  deadline: '23:59',
};

describe('useTodayTasks', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await seedDatabase();
    useTaskStore.setState({ tasks: [], categories: [] });
  });

  it('includes daily tasks and excludes tasks not scheduled for today', async () => {
    await useTaskStore.getState().addTask({
      ...baseTask,
      name: 'مهمة يومية',
      recurrence: 'daily',
      priority: 'flexible',
    });
    await useTaskStore.getState().addTask({
      ...baseTask,
      name: 'مهمة أسبوعية بعيدة',
      recurrence: 'weekly',
      recurrenceDays: [(new Date().getDay() + 3) % 7],
      priority: 'flexible',
    });

    const { result } = renderHook(() => useTodayTasks());

    await waitFor(() => expect(result.current.todayTasks.length).toBe(1));
    expect(result.current.todayTasks[0].name).toBe('مهمة يومية');
  });

  it('sorts today tasks by priority: urgent, important, flexible', async () => {
    await useTaskStore.getState().addTask({ ...baseTask, name: 'مرنة', recurrence: 'daily', priority: 'flexible' });
    await useTaskStore.getState().addTask({ ...baseTask, name: 'ضرورية', recurrence: 'daily', priority: 'urgent' });
    await useTaskStore.getState().addTask({ ...baseTask, name: 'مهمة', recurrence: 'daily', priority: 'important' });

    const { result } = renderHook(() => useTodayTasks());

    await waitFor(() => expect(result.current.todayTasks.length).toBe(3));
    expect(result.current.todayTasks.map((t) => t.priority)).toEqual(['urgent', 'important', 'flexible']);
  });

  it('completeTask records completion and updates completedIds, doneCount, completionRate', async () => {
    await useTaskStore.getState().addTask({ ...baseTask, name: 'مهمة', recurrence: 'daily', priority: 'urgent' });

    const { result } = renderHook(() => useTodayTasks());
    await waitFor(() => expect(result.current.todayTasks.length).toBe(1));
    const taskId = result.current.todayTasks[0].id;

    expect(result.current.completedIds.has(taskId)).toBe(false);
    expect(result.current.completionRate).toBe(0);

    await act(async () => {
      await result.current.completeTask(taskId);
    });

    await waitFor(() => expect(result.current.completedIds.has(taskId)).toBe(true));
    expect(result.current.doneCount).toBe(1);
    expect(result.current.completionRate).toBe(1);

    const stored = await db.taskCompletions.where('taskId').equals(taskId).toArray();
    expect(stored.length).toBe(1);
  });

  it('does not record a duplicate completion for an already-completed task', async () => {
    await useTaskStore.getState().addTask({ ...baseTask, name: 'مهمة', recurrence: 'daily', priority: 'urgent' });

    const { result } = renderHook(() => useTodayTasks());
    await waitFor(() => expect(result.current.todayTasks.length).toBe(1));
    const taskId = result.current.todayTasks[0].id;

    await act(async () => {
      await result.current.completeTask(taskId);
    });
    await waitFor(() => expect(result.current.completedIds.has(taskId)).toBe(true));

    await act(async () => {
      await result.current.completeTask(taskId);
    });

    const stored = await db.taskCompletions.where('taskId').equals(taskId).toArray();
    expect(stored.length).toBe(1);
  });

  it('returns a null timeAlert once every task for today is completed', async () => {
    await useTaskStore.getState().addTask({ ...baseTask, name: 'مهمة', recurrence: 'daily', priority: 'urgent', estimatedMinutes: 500 });

    const { result } = renderHook(() => useTodayTasks());
    await waitFor(() => expect(result.current.todayTasks.length).toBe(1));
    const taskId = result.current.todayTasks[0].id;

    await act(async () => {
      await result.current.completeTask(taskId);
    });

    await waitFor(() => expect(result.current.timeAlert).toBeNull());
  });
});
