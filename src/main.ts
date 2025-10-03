import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';
import { loggerMiddleware } from './middleware/logger/logger.middleware'; // Imported logger middleware

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use (loggerMiddleware); // Added logger middleware
//APPLY MIDDLEWARE GLOBALLY
  app.enableCors({
    origin: '*',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.use(cookieParser());
  app.setGlobalPrefix('api/v1');

  const port = process.env.PROJECT_PORT || 3000; // fallback if env not set
  await app.listen(port);

   console.log(`application is running on:${port}`);

} 
bootstrap();