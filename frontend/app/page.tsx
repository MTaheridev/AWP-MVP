'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function StartProcessPage() {
  const router = useRouter();
  const [employeeName, setEmployeeName] = useState('');
  const [leaveDays, setLeaveDays] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.startProcess({ employeeName, leaveDays });
      router.push('/tasks');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start process');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>Start Leave Request</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '1rem' }}>
          <label>
            Employee Name<br />
            <input
              type="text"
              value={employeeName}
              onChange={(e) => setEmployeeName(e.target.value)}
              required
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </label>
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label>
            Leave Days<br />
            <input
              type="number"
              min={1}
              max={365}
              value={leaveDays}
              onChange={(e) => setLeaveDays(Number(e.target.value))}
              required
              style={{ width: '100%', padding: '0.5rem' }}
            />
          </label>
        </div>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? 'Starting…' : 'Start Process'}
        </button>
      </form>
    </div>
  );
}
