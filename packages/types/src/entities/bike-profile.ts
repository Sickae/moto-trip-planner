import type { SurfaceType } from '../enums';

export interface BikeProfile {
  id: string;
  userId: string;
  name: string; // e.g. "My KTM 790"
  make: string;
  model: string;
  year?: number;
  tankSizeLiters: number;
  fuelConsumptionLper100km: number;
  groundClearanceMm: number;
  tyreType: TyreType;
  preferredSurfaces: SurfaceType[];
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export enum TyreType {
  ROAD = 'road',
  SPORT_TOURING = 'sport_touring',
  ADVENTURE = 'adventure',
  ENDURO = 'enduro',
  KNOBBY = 'knobby',
}
