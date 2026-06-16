import { Module } from '@nestjs/common';
import { CamundaModule } from './camunda/camunda.module';
import { ProcessModule } from './process/process.module';
import { TasksModule } from './tasks/tasks.module';

@Module({
  imports: [CamundaModule, ProcessModule, TasksModule],
})
export class AppModule {}
