import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ProcessService } from './process.service';
import { StartProcessDto } from './dto/start-process.dto';

@Controller('process')
export class ProcessController {
  constructor(private readonly processService: ProcessService) {}

  @Post('start')
  start(@Body() dto: StartProcessDto) {
    return this.processService.start(dto);
  }

  @Get(':id')
  getState(@Param('id') id: string) {
    return this.processService.getState(id);
  }
}
