import { Module } from '@nestjs/common';
import { RoutingService } from './routing.service';
import { ValhallaAdapter } from './adapters/valhalla.adapter';

@Module({
  providers: [RoutingService, ValhallaAdapter],
  exports: [RoutingService, ValhallaAdapter],
})
export class RoutingModule {}
