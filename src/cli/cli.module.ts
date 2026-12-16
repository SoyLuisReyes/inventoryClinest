import { Module } from '@nestjs/common';
import { CliService } from './cli.service';
import { InventoryModule } from '../inventory/inventory.module';
import { ExportModule } from 'src/export/export.module';

@Module({
  imports: [InventoryModule, ExportModule],
  providers: [CliService],
})
export class CliModule {}