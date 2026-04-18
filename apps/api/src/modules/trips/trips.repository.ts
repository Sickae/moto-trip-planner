import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TripEntity } from '../../database/entities/trip.entity';

@Injectable()
export class TripsRepository {
  constructor(
    @InjectRepository(TripEntity)
    private readonly repo: Repository<TripEntity>,
  ) {}

  /**
   * Find all trips owned by a user, with waypoints ordered by position.
   */
  async findByUser(userId: string): Promise<TripEntity[]> {
    return this.repo.find({
      where: { userId },
      relations: ['waypoints'],
      order: {
        updatedAt: 'DESC',
        waypoints: { position: 'ASC' },
      },
    });
  }

  /**
   * Find a single trip by ID with waypoints (ordered by position).
   */
  async findById(id: string): Promise<TripEntity | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['waypoints'],
      order: {
        waypoints: { position: 'ASC' },
      },
    });
  }

  async save(trip: Partial<TripEntity>): Promise<TripEntity> {
    const entity = this.repo.create(trip);
    return this.repo.save(entity);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
