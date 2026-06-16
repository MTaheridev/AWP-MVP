import { Injectable, NotFoundException } from '@nestjs/common';
import { CamundaService } from '../camunda/camunda.service';
import { StartProcessDto } from './dto/start-process.dto';

@Injectable()
export class ProcessService {
  constructor(private readonly camunda: CamundaService) {}

  async start(dto: StartProcessDto) {
    const result = await this.camunda.startProcess({
      employeeName: dto.employeeName,
      leaveDays: dto.leaveDays,
    });
    return {
      processInstanceKey: result.processInstanceKey,
      processDefinitionId: result.processDefinitionId,
      variables: { employeeName: dto.employeeName, leaveDays: dto.leaveDays },
    };
  }

  async getState(processInstanceKey: string) {
    try {
      const instance = await this.camunda.getProcessInstance(processInstanceKey);
      return {
        processInstanceKey: instance.processInstanceKey,
        processDefinitionId: instance.processDefinitionId,
        state: instance.state,
        startDate: instance.startDate,
        endDate: instance.endDate,
      };
    } catch (error) {
      throw new NotFoundException(
        `Process instance ${processInstanceKey} not found (it may not be exported yet).`,
      );
    }
  }
}
