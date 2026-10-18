import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { RbacService } from '../rbac/rbac.service';
import { Permission, UserRole } from '../rbac/rbac.types';

export const rbacGuard: CanActivateFn = (route, state) => {
  const rbacService = inject(RbacService);
  const router = inject(Router);

  const requiredPermission = route.data?.['requiredPermission'] as Permission | undefined;
  const requiredRoles = route.data?.['requiredRoles'] as UserRole[] | undefined;

  // 1. Check permission constraint if specified
  if (requiredPermission && !rbacService.hasPermission(requiredPermission)) {
    console.warn(`[RBAC Guard] Access Denied to '${state.url}'. Missing permission: '${requiredPermission}'. User role is: '${rbacService.currentRole()}'`);
    alert(`Access Denied: You need '${requiredPermission}' permission to access this page. Your active role is '${rbacService.currentRole()}'.`);
    router.navigate(['/dashboard']);
    return false;
  }

  // 2. Check role constraint if specified
  if (requiredRoles && requiredRoles.length > 0 && !rbacService.hasRole(requiredRoles)) {
    console.warn(`[RBAC Guard] Access Denied to '${state.url}'. Required roles: ${requiredRoles.join(', ')}. Current role: '${rbacService.currentRole()}'`);
    alert(`Access Denied: Restricted to roles: [${requiredRoles.join(', ')}].`);
    router.navigate(['/dashboard']);
    return false;
  }

  return true;
};
