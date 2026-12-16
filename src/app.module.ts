import { Module } from '@nestjs/common';
import { AppService } from './app.service';
import { CliModule } from './cli/cli.module';

@Module({
  imports: [CliModule],
  providers: [AppService],
})
export class AppModule {}
