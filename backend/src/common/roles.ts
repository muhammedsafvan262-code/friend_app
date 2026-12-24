import { SetMetadata } from '@nestjs/common';

export enum UserRole {
  NORMAL_USER = 'NORMAL_USER',
  ORGANIZATION = 'ORGANIZATION',
  CELEBRITY = 'CELEBRITY',
  CUSTOMER_CARE = 'CUSTOMER_CARE',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  RESTRICTED = 'RESTRICTED',
  BLOCKED = 'BLOCKED',
  SUSPENDED = 'SUSPENDED',
}

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
