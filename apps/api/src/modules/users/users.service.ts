import { Injectable, Logger } from '@nestjs/common';
import { UserEntity } from '../../database/entities/user.entity';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly usersRepository: UsersRepository) {}

  /**
   * Find a user by their external auth provider ID, creating them if they
   * don't yet exist. This is the primary way users enter the system --
   * on first authenticated request, a local user record is auto-provisioned.
   */
  async findOrCreate(externalId: string, email?: string): Promise<UserEntity> {
    const existing = await this.usersRepository.findByExternalId(externalId);
    if (existing) {
      return existing;
    }

    this.logger.log(`Creating new user for externalId=${externalId}`);

    const displayName = email ? email.split('@')[0] ?? 'rider' : 'rider';

    return this.usersRepository.save({
      externalId,
      email: email ?? `${externalId}@placeholder.local`,
      displayName,
    });
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.usersRepository.findById(id);
  }

  async findByExternalId(externalId: string): Promise<UserEntity | null> {
    return this.usersRepository.findByExternalId(externalId);
  }
}
