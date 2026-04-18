import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RouteEntity } from '../../database/entities/route.entity';

@Injectable()
export class RoutesService {
  constructor(
    @InjectRepository(RouteEntity)
    private readonly repo: Repository<RouteEntity>,
  ) {}

  async findById(id: string): Promise<RouteEntity> {
    const route = await this.repo.findOne({ where: { id } });
    if (!route) {
      throw new NotFoundException(`Route ${id} not found`);
    }
    return route;
  }

  async save(route: Partial<RouteEntity>): Promise<RouteEntity> {
    const entity = this.repo.create(route);
    return this.repo.save(entity);
  }
}
