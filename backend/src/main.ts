import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Autorise le frontend Angular (http://localhost:4200) à tester vos routes en direct
  app.enableCors();

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
