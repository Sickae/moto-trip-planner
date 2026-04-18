import { Injectable, Logger } from '@nestjs/common';
import { ValhallaAdapter } from './adapters/valhalla.adapter';
import type { RoutingRequest, RouteResult } from './routing.types';

@Injectable()
export class RoutingService {
  private readonly logger = new Logger(RoutingService.name);

  constructor(private readonly valhallaAdapter: ValhallaAdapter) {}

  /**
   * Compute a motorcycle-optimized route for the given waypoints.
   * Delegates to Valhalla with moto-specific costing configuration and
   * logs timing for performance observability.
   */
  async computeRoute(request: RoutingRequest): Promise<RouteResult> {
    const startTime = Date.now();

    this.logger.log(
      `Computing route for ${request.waypoints.length} waypoints (mode=${request.mode})`,
    );

    const result = await this.valhallaAdapter.route(request);

    const elapsed = Date.now() - startTime;
    this.logger.log(
      `Route computed in ${elapsed}ms: ${(result.distanceMeters / 1000).toFixed(1)}km`,
    );

    return result;
  }
}
