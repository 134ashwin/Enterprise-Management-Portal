import { Component, OnInit, signal, computed, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserManagementService } from '../services/user-management.service';
import { ManagedUser, CreateUserRequest, UpdateUserRequest } from '../models/user-management.model';
import { RbacService } from '../../../core/rbac/rbac.service';
import { UserRole } from '../../../core/rbac/rbac.types';
import { HasPermissionDirective } from '../../../core/rbac/has-permission.directive';
import { HasRoleDirective } from '../../../core/rbac/has-role.directive';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    HasPermissionDirective
  ],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserManagementService);
  rbacService = inject(RbacService);

  // Users State Signals
  users = signal<ManagedUser[]>([]);
  isLoading = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  toastMessage = signal<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Search & Filter Signals
  searchQuery = signal<string>('');
  selectedRoleFilter = signal<string>('ALL');
  selectedStatusFilter = signal<string>('ALL');

  // Modal State Signals (Strict Backdrop Locked)
  isModalOpen = signal<boolean>(false);
  isEditing = signal<boolean>(false);
  editingUserId = signal<number | null>(null);
  modalShakeAnimation = signal<boolean>(false);

  // Delete Confirmation Modal State
  isDeleteModalOpen = signal<boolean>(false);
  userToDelete = signal<ManagedUser | null>(null);

  // Reactive Form
  userForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    mobileNumber: [
      '',
      [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,20}$/)]
    ],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    role: ['Employee', [Validators.required]],
    status: ['Active', [Validators.required]]
  });

  // Available Roles
  readonly rolesList: UserRole[] = ['Admin', 'Sub-Admin', 'Employee', 'Lowest Employee'];

  // Computed Metrics
  totalUsersCount = computed(() => this.users().length);
  adminsCount = computed(() => this.users().filter(u => u.role === 'Admin').length);
  subAdminsCount = computed(() => this.users().filter(u => u.role === 'Sub-Admin').length);
  employeesCount = computed(() => this.users().filter(u => u.role === 'Employee' || u.role === 'Lowest Employee').length);
  activeUsersCount = computed(() => this.users().filter(u => u.status === 'Active').length);

  // Computed Filtered List
  filteredUsers = computed(() => {
    let result = this.users();
    const query = this.searchQuery().trim().toLowerCase();
    const roleFilter = this.selectedRoleFilter();
    const statusFilter = this.selectedStatusFilter();

    if (query) {
      result = result.filter(u => 
        u.name.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        u.mobileNumber.toLowerCase().includes(query) ||
        u.role.toLowerCase().includes(query)
      );
    }

    if (roleFilter !== 'ALL') {
      result = result.filter(u => u.role === roleFilter);
    }

    if (statusFilter !== 'ALL') {
      result = result.filter(u => u.status === statusFilter);
    }

    return result;
  });

  // Permissions helpers for template
  canManageUsers = computed(() => this.rbacService.hasPermission('MANAGE_USERS'));
  canDeleteUsers = computed(() => this.rbacService.hasPermission('DELETE_USERS'));

  ngOnInit(): void {
    this.loadUsers();
  }

  /**
   * Fetch users from backend API
   */
  loadUsers(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load users:', err);
       // this.errorMessage.set('Could not fetch users from backend. Please verify the API is running.');
        this.isLoading.set(false);
      }
    });
  }

  /**
   * STRICT MODAL BEHAVIOR:
   * Prevent Escape key from closing the modal.
   * Modal ONLY closes when user explicitly clicks Cross (X) or Cancel button.
   */
  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent): void {
    if (this.isModalOpen() && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.triggerModalLockedNotice();
    }
  }

  /**
   * Visual feedback when user tries to close by clicking backdrop or pressing Escape
   */
  onBackdropClick(event: MouseEvent): void {
    event.stopPropagation();
    this.triggerModalLockedNotice();
  }

  private triggerModalLockedNotice(): void {
    this.modalShakeAnimation.set(true);
    setTimeout(() => this.modalShakeAnimation.set(false), 500);
  }

  /**
   * Open Add User Modal
   */
  openAddModal(): void {
    if (!this.canManageUsers()) {
      this.showToast('You must have Admin privileges to create users.', 'error');
      return;
    }

    this.isEditing.set(false);
    this.editingUserId.set(null);
    this.userForm.reset({
      name: '',
      mobileNumber: '',
      email: '',
      role: 'Employee',
      status: 'Active'
    });
    this.isModalOpen.set(true);
  }

  /**
   * Open Edit User Modal prefilled with user data
   */
  openEditModal(user: ManagedUser): void {
    if (!this.canManageUsers()) {
      this.showToast('You must have Admin privileges to edit users.', 'error');
      return;
    }

    this.isEditing.set(true);
    this.editingUserId.set(user.id);
    this.userForm.patchValue({
      name: user.name,
      mobileNumber: user.mobileNumber,
      email: user.email,
      role: user.role,
      status: user.status
    });
    this.isModalOpen.set(true);
  }

  /**
   * Strictly close modal ONLY on explicit X or Cancel click
   */
  closeModal(): void {
    this.isModalOpen.set(false);
    this.isEditing.set(false);
    this.editingUserId.set(null);
    this.userForm.reset();
  }

  /**
   * Form Submit handler
   */
  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const formVal = this.userForm.value;

    if (this.isEditing() && this.editingUserId() !== null) {
      const updatePayload: UpdateUserRequest = {
        name: formVal.name,
        mobileNumber: formVal.mobileNumber,
        email: formVal.email,
        role: formVal.role,
        status: formVal.status
      };

      this.userService.updateUser(this.editingUserId()!, updatePayload).subscribe({
        next: (updated) => {
          this.users.update(list => list.map(u => u.id === updated.id ? updated : u));
          this.isSubmitting.set(false);
          this.closeModal();
          this.showToast(`User '${updated.name}' updated successfully!`, 'success');
        },
        error: (err) => {
          this.isSubmitting.set(false);
          console.error('Update failed:', err);
          this.showToast(err?.error?.message || 'Failed to update user.', 'error');
        }
      });
    } else {
      const createPayload: CreateUserRequest = {
        name: formVal.name,
        mobileNumber: formVal.mobileNumber,
        email: formVal.email,
        role: formVal.role,
        status: formVal.status
      };

      this.userService.createUser(createPayload).subscribe({
        next: (created) => {
          this.users.update(list => [created, ...list]);
          this.isSubmitting.set(false);
          this.closeModal();
          this.showToast(`User '${created.name}' created successfully with role '${created.role}'!`, 'success');
        },
        error: (err) => {
          this.isSubmitting.set(false);
          console.error('Create failed:', err);
          this.showToast(err?.error?.message || 'Failed to create user. Email may already be in use.', 'error');
        }
      });
    }
  }

  /**
   * Dynamic live role update from table row dropdown
   */
  onRoleChange(user: ManagedUser, event: Event): void {
    if (!this.canManageUsers()) {
      this.showToast('Only Admins can change user roles.', 'error');
      // Revert dropdown display
      this.loadUsers();
      return;
    }

    const selectElement = event.target as HTMLSelectElement;
    const newRole = selectElement.value as UserRole;

    if (newRole === user.role) return;

    this.userService.updateRole(user.id, newRole).subscribe({
      next: (updated) => {
        this.users.update(list => list.map(u => u.id === updated.id ? updated : u));
        this.showToast(`Role for '${user.name}' updated to '${newRole}'`, 'success');
      },
      error: (err) => {
        console.error('Role update failed:', err);
        this.showToast(err?.error?.message || 'Failed to update role.', 'error');
        // Revert selection
        this.loadUsers();
      }
    });
  }

  /**
   * Open Delete confirmation modal
   */
  openDeleteModal(user: ManagedUser): void {
    if (!this.canDeleteUsers()) {
      this.showToast('You do not have permission to delete users.', 'error');
      return;
    }
    this.userToDelete.set(user);
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen.set(false);
    this.userToDelete.set(null);
  }

  confirmDelete(): void {
    const user = this.userToDelete();
    if (!user) return;

    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.users.update(list => list.filter(u => u.id !== user.id));
        this.closeDeleteModal();
        this.showToast(`User '${user.name}' has been soft-deleted and logged to approval queue.`, 'info');
      },
      error: (err) => {
        console.error('Delete failed:', err);
        this.closeDeleteModal();
        this.showToast(err?.error?.message || 'Failed to delete user.', 'error');
      }
    });
  }

  // Toast feedback helper
  showToast(text: string, type: 'success' | 'error' | 'info' = 'info'): void {
    this.toastMessage.set({ text, type });
    setTimeout(() => {
      if (this.toastMessage()?.text === text) {
        this.toastMessage.set(null);
      }
    }, 4000);
  }

  // Search and Filter helpers
  onSearchInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.searchQuery.set(val);
  }

  clearSearch(): void {
    this.searchQuery.set('');
  }

  setRoleFilter(role: string): void {
    this.selectedRoleFilter.set(role);
  }

  setStatusFilter(status: string): void {
    this.selectedStatusFilter.set(status);
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.selectedRoleFilter.set('ALL');
    this.selectedStatusFilter.set('ALL');
  }

  // Visual helper styles
  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'Admin':
        return 'role-badge-admin';
      case 'Sub-Admin':
        return 'role-badge-subadmin';
      case 'Employee':
        return 'role-badge-employee';
      case 'Lowest Employee':
        return 'role-badge-lowest';
      default:
        return 'role-badge-default';
    }
  }

  getInitials(name: string): string {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }
}
