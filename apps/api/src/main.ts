import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse() as string | { message?: string | string[]; error?: string };
      if (typeof res === 'string') {
        message = res;
      } else if (Array.isArray(res.message)) {
        message = res.message.join(' • ');
      } else if (res.message) {
        message = res.message;
      } else if (res.error) {
        message = res.error;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    response.status(status).json({
      statusCode: status,
      error: message,
    });
  }
}

export function configureNestApp(app: INestApplication): void {
  const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
    : true;

  app.enableCors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalFilters(new ApiExceptionFilter());
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureNestApp(app);

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
  console.log(`[FleetBucket API] NestJS server running on http://localhost:${port}`);
}

if (require.main === module) {
  bootstrap();
}
