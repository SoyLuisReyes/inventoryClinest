import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { CliService } from './cli/cli.service';

async function bootstrap() {
  // logger: false evita que los logs de arranque de Nest ensucien el menú
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error'],
  });

  const cli = app.get(CliService);
  await cli.start();
  await app.close();
}

bootstrap();