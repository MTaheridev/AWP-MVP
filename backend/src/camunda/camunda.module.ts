import { Global, Module } from '@nestjs/common';
import { CamundaService } from './camunda.service';

@Global()
@Module({
  providers: [CamundaService],
  exports: [CamundaService],
})
export class CamundaModule {}
