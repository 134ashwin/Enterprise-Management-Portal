import { UserRole } from '../../../core/rbac/rbac.types';

export interface ManagedUser {
  id: number;
  name: string;
  mobileNumber: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  name: string;
  mobileNumber: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Inactive';
}

export interface UpdateUserRequest {
  name: string;
  mobileNumber: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Inactive';
}

export interface UpdateUserRoleRequest {
  role: UserRole;
}
