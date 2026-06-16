import 'reflect-metadata';
import { config } from 'dotenv';
import { NestFactory } from '@nestjs/core';

config();
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  const port = process.env.PORT ? Number(process.env.PORT) : 3001;
  await app.listen(port);
  console.log(`[AWP] Backend listening on http://localhost:${port}`);
}

bootstrap();
