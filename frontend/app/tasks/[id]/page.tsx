'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, TaskDetail } from '@/lib/api';

export default function TaskDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [task, setTask] = useState<TaskDetail | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api.getTask(params.id);
      setTask(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load task');
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  async function handleAction(approve: boolean) {
    setActing(true);
    setError('');
    try {
      if (approve) {
        await api.approveTask(params.id);
      } else {
        await api.rejectTask(params.id);
      }
      router.push('/tasks');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
      setActing(false);
    }
  }

  if (loading) return <p>Loading…</p>;
  if (!task) return <p>{error || 'Task not found'}</p>;

  return (
    <div>
      <h2>{task.name}</h2>
      <p><strong>Task ID:</strong> {task.userTaskKey}</p>
      <p><strong>Status:</strong> {task.state}</p>
      <p><strong>Process Instance:</strong> {task.processInstanceKey}</p>

      <h3>Process Variables</h3>
      <table border={1} cellPadding={8} style={{ borderCollapse: 'collapse', marginBottom: '1rem' }}>
        <tbody>
          {Object.entries(task.variables).map(([key, value]) => (
            <tr key={key}>
              <td><strong>{key}</strong></td>
              <td>{String(value)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <button onClick={() => handleAction(true)} disabled={acting} style={{ marginRight: '0.5rem' }}>
        Approve
      </button>
      <button onClick={() => handleAction(false)} disabled={acting}>
        Reject
      </button>
    </div>
  );
}
