import { Controller, Get, Param, Post } from '@nestjs/common';
import { TasksService } from './tasks.service';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  list() {
    return this.tasksService.list();
  }

  @Get(':id')
  detail(@Param('id') id: string) {
    return this.tasksService.detail(id);
  }

  @Post(':id/approve')
  approve(@Param('id') id: string) {
    return this.tasksService.approve(id);
  }

  @Post(':id/reject')
  reject(@Param('id') id: string) {
    return this.tasksService.reject(id);
  }
}
