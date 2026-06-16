'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, TaskSummary } from '@/lib/api';

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskSummary[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api.listTasks();
      setTasks(result.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <h2 style={{ margin: 0 }}>Tasks</h2>
        <button onClick={loadTasks} disabled={loading}>
          Refresh
        </button>
      </div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading && <p>Loading…</p>}
      {!loading && tasks.length === 0 && <p>No open tasks.</p>}
      {!loading && tasks.length > 0 && (
        <table border={1} cellPadding={8} style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>Task ID</th>
              <th>Task Name</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.userTaskKey}>
                <td>{task.userTaskKey}</td>
                <td>{task.name}</td>
                <td>{task.state}</td>
                <td>
                  <a href={`/tasks/${task.userTaskKey}`}>Open</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
