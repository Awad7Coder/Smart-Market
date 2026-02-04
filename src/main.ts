import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { json } from 'express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });

  app.use(
    json({
      verify: (req: any, res, buf) => {
        if (req.url.startsWith('/webhooks/')) {
          req.rawBody = buf;
        }
      },
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('My API')
    .setDescription('API documentation for frontend team')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document, {
    swaggerOptions: {
      operationsSorter: (a, b) => {
        const methodsOrder = ["get", "post", "patch", "put", "delete"];
        const indexA = methodsOrder.indexOf(a.get("method"));
        const indexB = methodsOrder.indexOf(b.get("method"));
        if (indexA !== indexB) {
          return indexA - indexB;
        }
        return a.get("path").localeCompare(b.get("path"));
      },
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(` Application is running on: http://localhost:${port}`);
  console.log(` Webhook endpoint: http://localhost:${port}/webhooks/stripe`);
}

bootstrap();