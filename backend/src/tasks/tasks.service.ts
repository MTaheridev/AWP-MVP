import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CamundaService } from '../camunda/camunda.service';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(private readonly camunda: CamundaService) {}

  async list() {
    const result = await this.camunda.searchOpenTasks();
    const items = (result.items ?? []).map((task) => ({
      userTaskKey: task.userTaskKey,
      name: task.name,
      state: task.state,
      processInstanceKey: task.processInstanceKey,
    }));
    return { items };
  }

  async detail(userTaskKey: string) {
    const task = await this.fetchTask(userTaskKey);
    const variables = await this.fetchVariables(userTaskKey);
    return {
      userTaskKey: task.userTaskKey,
      name: task.name,
      state: task.state,
      processInstanceKey: task.processInstanceKey,
      variables,
    };
  }

  async approve(userTaskKey: string) {
    await this.camunda.completeTask(userTaskKey, true);
    return { userTaskKey, approved: true, status: 'COMPLETED' };
  }

  async reject(userTaskKey: string) {
    await this.camunda.completeTask(userTaskKey, false);
    return { userTaskKey, approved: false, status: 'COMPLETED' };
  }

  private async fetchTask(userTaskKey: string) {
    try {
      return await this.camunda.getTask(userTaskKey);
    } catch (error) {
      throw new NotFoundException(`User task ${userTaskKey} not found.`);
    }
  }

  // User task variables are eventually consistent; retry briefly before giving up.
  private async fetchVariables(
    userTaskKey: string,
  ): Promise<Record<string, unknown>> {
    for (let attempt = 1; attempt <= 3; attempt++) {
      const result = await this.camunda.searchTaskVariables(userTaskKey);
      const items = result.items ?? [];
      if (items.length > 0) {
        return items.reduce<Record<string, unknown>>((acc, variable) => {
          acc[variable.name] = this.parseValue(variable.value);
          return acc;
        }, {});
      }
      if (attempt < 3) {
        await this.delay(500);
      }
    }
    this.logger.warn(`No variables found for task ${userTaskKey} after retries.`);
    return {};
  }

  private parseValue(raw: unknown): unknown {
    if (typeof raw !== 'string') {
      return raw;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
