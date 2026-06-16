const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export type StartProcessInput = {
  employeeName: string;
  leaveDays: number;
};

export type StartProcessResult = {
  processInstanceKey: string;
  processDefinitionId: string;
  variables: StartProcessInput;
};

export type TaskSummary = {
  userTaskKey: string;
  name: string;
  state: string;
  processInstanceKey: string;
};

export type TaskDetail = TaskSummary & {
  variables: Record<string, unknown>;
};

export type CompleteTaskResult = {
  userTaskKey: string;
  approved: boolean;
  status: string;
};

export type ProcessState = {
  processInstanceKey: string;
  processDefinitionId: string;
  state: string;
  startDate?: string;
  endDate?: string;
};

export const api = {
  startProcess: (body: StartProcessInput) =>
    request<StartProcessResult>('/process/start', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  listTasks: () => request<{ items: TaskSummary[] }>('/tasks'),

  getTask: (id: string) => request<TaskDetail>(`/tasks/${id}`),

  approveTask: (id: string) =>
    request<CompleteTaskResult>(`/tasks/${id}/approve`, { method: 'POST' }),

  rejectTask: (id: string) =>
    request<CompleteTaskResult>(`/tasks/${id}/reject`, { method: 'POST' }),

  getProcess: (id: string) => request<ProcessState>(`/process/${id}`),
};
