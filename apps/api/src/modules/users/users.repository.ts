import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../../database/entities/user.entity';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repo: Repository<UserEntity>,
  ) {}

  async findByExternalId(externalId: string): Promise<UserEntity | null> {
    return this.repo.findOne({ where: { externalId } });
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  async save(user: Partial<UserEntity>): Promise<UserEntity> {
    const entity = this.repo.create(user);
    return this.repo.save(entity);
  }
}
