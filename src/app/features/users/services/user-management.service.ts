import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { ManagedUser, CreateUserRequest, UpdateUserRequest, UpdateUserRoleRequest } from '../models/user-management.model';
import { UserRole } from '../../../core/rbac/rbac.types';

@Injectable({
  providedIn: 'root'
})
export class UserManagementService {
  private api = inject(ApiService);

  /**
   * Fetch all managed users
   */
  getUsers(): Observable<ManagedUser[]> {
    return this.api.get<ManagedUser[]>('users');
  }

  /**
   * Fetch single user details
   */
  getUserById(id: number): Observable<ManagedUser> {
    return this.api.get<ManagedUser>(`users/${id}`);
  }

  /**
   * Create a new user with assigned role and status
   */
  createUser(payload: CreateUserRequest): Observable<ManagedUser> {
    return this.api.post<ManagedUser>('users', payload);
  }

  /**
   * Update full user details
   */
  updateUser(id: number, payload: UpdateUserRequest): Observable<ManagedUser> {
    return this.api.put<ManagedUser>(`users/${id}`, payload);
  }

  /**
   * Dynamically update role from table dropdown
   */
  updateRole(id: number, role: UserRole): Observable<ManagedUser> {
    const payload: UpdateUserRoleRequest = { role };
    return this.api.patch<ManagedUser>(`users/${id}/role`, payload);
  }

  /**
   * Trigger user deletion sequence (soft-delete / routing to approval)
   */
  deleteUser(id: number): Observable<{ message: string }> {
    return this.api.delete<{ message: string }>(`users/${id}`);
  }
}
