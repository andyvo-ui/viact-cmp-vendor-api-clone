import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { GroupingUnitController } from './grouping-unit.controller';
import { GroupingUnitService } from './grouping-unit.service';

@Module({
  imports: [HttpModule],
  controllers: [GroupingUnitController],
  providers: [GroupingUnitService],
  exports: [GroupingUnitService],
})
export class GroupingUnitModule {}
