import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {

  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true, // automatically transform payloads to be objects typed according to their DTO classes
    }),
  );
  // allow the deployed frontend, or any origin when unset (local dev)
  app.enableCors({origin: process.env.FRONTEND_URL ?? true});
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
