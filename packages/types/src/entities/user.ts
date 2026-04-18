export interface User {
  id: string;
  externalId: string; // Auth provider ID (Clerk/Auth0)
  email: string;
  displayName: string;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}
