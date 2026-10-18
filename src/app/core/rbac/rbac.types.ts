export type UserRole = 'Admin' | 'Sub-Admin' | 'Employee' | 'Lowest Employee';

export type Permission = 
  | 'MANAGE_USERS'     // Create, update, assign roles
  | 'DELETE_USERS'     // Delete users
  | 'ACCESS_DELETES'   // Access Deletes approval queue
  | 'EDIT_PRODUCTS'    // Create / edit products and SKUs
  | 'VIEW_RECORDS';    // General read access

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  'Admin': [
    'MANAGE_USERS',
    'DELETE_USERS',
    'ACCESS_DELETES',
    'EDIT_PRODUCTS',
    'VIEW_RECORDS'
  ],
  'Sub-Admin': [
    'EDIT_PRODUCTS',
    'VIEW_RECORDS'
  ],
  'Employee': [
    'VIEW_RECORDS'
  ],
  'Lowest Employee': [
    'VIEW_RECORDS'
  ]
};

export interface CurrentUserSession {
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}
