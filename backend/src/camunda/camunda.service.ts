import {
  Injectable,
  Logger,
  OnModuleInit,
  InternalServerErrorException,
} from '@nestjs/common';
import { existsSync } from 'fs';
import { join } from 'path';
import { createCamundaClient } from '@camunda8/orchestration-cluster-api';

const PROCESS_DEFINITION_ID = 'leave-request';

type StartVariables = { employeeName: string; leaveDays: number };

// Branded key types from the SDK — cast plain strings at the boundary.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyKey = any;

@Injectable()
export class CamundaService implements OnModuleInit {
  private readonly logger = new Logger(CamundaService.name);
  private readonly client = createCamundaClient();

  readonly processDefinitionId = PROCESS_DEFINITION_ID;

  async onModuleInit(): Promise<void> {
    await this.assertConnection();
    await this.deployProcess();
  }

  private async assertConnection(): Promise<void> {
    try {
      const topology = await this.client.getTopology();
      this.logger.log(
        `Connected to Camunda. Brokers: ${topology.brokers?.length ?? 0}`,
      );
    } catch (error) {
      this.logger.error(
        `Could not reach Camunda at ${process.env.CAMUNDA_REST_ADDRESS ?? 'default localhost'}. ` +
          'Is the Docker Compose stack running?',
      );
      throw error;
    }
  }

  private async deployProcess(): Promise<void> {
    const bpmnPath = this.resolveBpmnPath();
    const result = await this.client.deployResourcesFromFiles([bpmnPath]);
    const deployed = result.processes
      ?.map((p) => p.processDefinitionId)
      .join(', ');
    this.logger.log(`Deployed BPMN from ${bpmnPath}: ${deployed}`);
  }

  private resolveBpmnPath(): string {
    const candidates = [
      join(__dirname, '..', 'camunda', 'leave-request.bpmn'),
      join(process.cwd(), '..', 'camunda', 'leave-request.bpmn'),
      join(process.cwd(), 'camunda', 'leave-request.bpmn'),
    ];
    const found = candidates.find((p) => existsSync(p));
    if (!found) {
      throw new InternalServerErrorException(
        `Could not locate leave-request.bpmn. Looked in: ${candidates.join(' | ')}`,
      );
    }
    return found;
  }

  startProcess(variables: StartVariables) {
    return this.client.createProcessInstance({
      processDefinitionId: PROCESS_DEFINITION_ID as AnyKey,
      variables,
    });
  }

  searchOpenTasks() {
    return this.client.searchUserTasks(
      {
        filter: {
          state: 'CREATED',
          processDefinitionId: PROCESS_DEFINITION_ID as AnyKey,
        },
        page: { limit: 50 },
        sort: [{ field: 'creationDate', order: 'DESC' }],
      },
      { consistency: { waitUpToMs: 5000 } },
    );
  }

  getTask(userTaskKey: string) {
    return this.client.getUserTask(
      { userTaskKey: userTaskKey as AnyKey },
      { consistency: { waitUpToMs: 5000 } },
    );
  }

  searchTaskVariables(userTaskKey: string) {
    return this.client.searchUserTaskVariables(
      { userTaskKey: userTaskKey as AnyKey, page: { limit: 100 } },
      { consistency: { waitUpToMs: 5000 } },
    );
  }

  completeTask(userTaskKey: string, approved: boolean) {
    return this.client.completeUserTask({
      userTaskKey: userTaskKey as AnyKey,
      variables: { approved },
    });
  }

  getProcessInstance(processInstanceKey: string) {
    return this.client.getProcessInstance(
      { processInstanceKey: processInstanceKey as AnyKey },
      { consistency: { waitUpToMs: 5000 } },
    );
  }
}
