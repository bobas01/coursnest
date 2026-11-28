import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Autorise le frontend Angular (http://localhost:4200) à tester vos routes en direct
  app.enableCors();

  // Documentation interactive de l'API : http://localhost:3000/api
  const config = new DocumentBuilder()
    .setTitle('Cours NestJS')
    .setDescription('Routes créées pendant le cours')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
