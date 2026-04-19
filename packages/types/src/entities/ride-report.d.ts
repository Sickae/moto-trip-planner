import type { SurfaceType } from '../enums';
export interface RideReport {
    id: string;
    routeId: string;
    userId: string;
    rating: 1 | 2 | 3 | 4 | 5;
    title?: string;
    body: string;
    surfaceConditions: SurfaceType[];
    /** Relative S3 paths for attached photos */
    photoKeys: string[];
    riddenAt: Date;
    createdAt: Date;
}
//# sourceMappingURL=ride-report.d.ts.map