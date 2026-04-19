import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { FastifyRequest } from 'fastify';
import type { AuthenticatedUser } from './auth.types';

/**
 * Guard that authenticates requests via Clerk JWT tokens.
 *
 * TODO: PRODUCTION SECURITY - This implementation decodes the JWT payload without
 * verifying the signature. Before shipping to production, replace with proper JWKS
 * validation using Clerk's public keys from:
 *   https://<clerk-domain>/.well-known/jwks.json
 *
 * In development mode, also accepts an x-user-id header for easier testing.
 */
@Injectable()
export class ClerkGuard implements CanActivate {
  private readonly logger = new Logger(ClerkGuard.name);
  private readonly isDevelopment: boolean;

  constructor(private readonly configService: ConfigService) {
    this.isDevelopment = this.configService.get<string>('NODE_ENV') !== 'production';
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<FastifyRequest & { user?: AuthenticatedUser }>();

    // Development-only: allow x-user-id header for testing
    if (this.isDevelopment) {
      const devUserId = request.headers['x-user-id'];
      if (typeof devUserId === 'string' && devUserId.length > 0) {
        const devEmail = request.headers['x-user-email'];
        request.user = {
          externalId: devUserId,
          ...(typeof devEmail === 'string' && { email: devEmail }),
        };
        return true;
      }
    }

    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    const token = authHeader.slice(7);
    const payload = this.decodeJwtPayload(token);

    if (!payload || typeof payload['sub'] !== 'string') {
      throw new UnauthorizedException('Invalid JWT: missing sub claim');
    }

    const email = typeof payload['email'] === 'string' ? payload['email'] : undefined;
    request.user = {
      externalId: payload['sub'],
      ...(email !== undefined && { email }),
    };

    return true;
  }

  /**
   * Decode the JWT payload (middle segment) from base64url.
   * WARNING: This does NOT verify the signature. See TODO above.
   */
  private decodeJwtPayload(token: string): Record<string, unknown> | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        this.logger.warn('JWT does not have 3 parts');
        return null;
      }

      const payloadBase64 = parts[1]!;
      // Base64url to base64
      const base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
      const jsonString = Buffer.from(base64, 'base64').toString('utf-8');

      return JSON.parse(jsonString) as Record<string, unknown>;
    } catch (error) {
      this.logger.warn('Failed to decode JWT payload', error);
      return null;
    }
  }
}
