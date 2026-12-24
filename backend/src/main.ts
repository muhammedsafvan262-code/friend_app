import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true, credentials: true });
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: false }));

  const config = new DocumentBuilder()
    .setTitle('Friends Connect, Events & Celebrity API')
    .setDescription(
      'REST API & Socket.IO signaling for Random Friends Audio Connect, Location Events, Celebrity Premium Calls, Customer Care, and Super Admin.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT || 4000);
  await app.listen(port);
  console.log(`Backend API running at http://localhost:${port}`);
  console.log(`Swagger Docs at http://localhost:${port}/api/docs`);
}

bootstrap();
