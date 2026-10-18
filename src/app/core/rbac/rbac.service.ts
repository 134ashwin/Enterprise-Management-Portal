import { Injectable, signal, computed } from '@angular/core';
import { UserRole, Permission, ROLE_PERMISSIONS, CurrentUserSession } from './rbac.types';

@Injectable({
  providedIn: 'root'
})
export class RbacService {
  private readonly STORAGE_ROLE_KEY = 'dmello_active_role';

  // Active role signal - loads from localStorage if present or defaults to 'Admin'
  private initialRole(): UserRole {
    const saved = localStorage.getItem(this.STORAGE_ROLE_KEY) as UserRole | null;
    if (saved && (saved === 'Admin' || saved === 'Sub-Admin' || saved === 'Employee' || saved === 'Lowest Employee')) {
      return saved;
    }
    return 'Admin'; // Default admin session for Kailash Choudhary
  }

  readonly currentRole = signal<UserRole>(this.initialRole());

  readonly currentUser = signal<CurrentUserSession>({
    name: 'Kailash Choudhary',
    email: 'kailash@dmello.com',
    role: this.initialRole(),
    avatarUrl: 'https://ui-avatars.com/api/?name=Kailash+Choudhary&background=d69e2e&color=fff'
  });

  // Dynamically computed list of permissions according to the role
  readonly currentPermissions = computed<Permission[]>(() => {
    const role = this.currentRole();
    return ROLE_PERMISSIONS[role] || [];
  });

  /**
   * Check if current user has a specific permission
   */
  hasPermission(permission: Permission): boolean {
    return this.currentPermissions().includes(permission);
  }

  /**
   * Check if current user has any of the given permissions
   */
  hasAnyPermission(permissions: Permission[]): boolean {
    const active = this.currentPermissions();
    return permissions.some(p => active.includes(p));
  }

  /**
   * Check if current user matches given role(s)
   */
  hasRole(roleOrRoles: UserRole | UserRole[]): boolean {
    const current = this.currentRole();
    if (Array.isArray(roleOrRoles)) {
      return roleOrRoles.includes(current);
    }
    return current === roleOrRoles;
  }

  /**
   * Dynamically switch active role for live RBAC demonstration and workflow testing
   */
  setRole(newRole: UserRole): void {
    this.currentRole.set(newRole);
    this.currentUser.update(user => ({ ...user, role: newRole }));
    localStorage.setItem(this.STORAGE_ROLE_KEY, newRole);
    console.log(`[RBAC] Active role switched to: ${newRole}`);
  }
}
