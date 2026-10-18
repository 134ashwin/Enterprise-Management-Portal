import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { RbacService } from '../../../../core/rbac/rbac.service';
import { UserRole, Permission } from '../../../../core/rbac/rbac.types';

interface MetricCard {
  title: string;
  value: number | string;
  colorClass: string;
  icon: string;
  progress?: number;
}

interface NavItem {
  label: string;
  icon: string;
  route: string;
  permission?: Permission;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, 
    RouterLink, 
    RouterLinkActive, 
    RouterOutlet
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  rbacService = inject(RbacService);
  metrics = signal<MetricCard[]>([
    { title: 'USERS', value: 5, colorClass: 'border-blue', icon: 'fa-user' },
    { title: 'SUPPLIERS', value: 8, colorClass: 'border-green', icon: 'fa-users' },
    { title: 'PRODUCTS', value: 8781, colorClass: 'border-cyan', icon: 'fa-box', progress: 65 },
    { title: 'ORDERS', value: 18435, colorClass: 'border-amber', icon: 'fa-clipboard-list' }
  ]);

  navItems = signal<NavItem[]>([
    //{ label: 'Dashboard', icon: 'fa-tachometer-alt', route: '/dashboard' },
    { label: 'Users', icon: 'fa-user', route: '/dashboard/users', permission: 'MANAGE_USERS' },
    { label: 'Brand', icon: 'fa-tag', route: '/dashboard/brand' },
    { label: 'Category', icon: 'fa-th-large', route: '/dashboard/category' },
    { label: 'Production Unit', icon: 'fa-history', route: '/dashboard/history' },
    { label: 'Products/Main-SKU', icon: 'fa-box', route: '/dashboard/products' },
    { label: 'B2B & B2C Sales', icon: 'fa-chart-line', route: '/dashboard/sales' },
    { label: 'Sales', icon: 'fa-file-excel', route: '/dashboard/sales-orders' },
    { label: 'Customers', icon: 'fa-user-friends', route: '/dashboard/customers' },
    { label: 'Supplier', icon: 'fa-truck-loading', route: '/dashboard/supplier-products' },
    { label: 'Returns', icon: 'fa-undo', route: '/dashboard/returns' },
    { label: 'History', icon: 'fa-history', route: '/dashboard/history' },
    { label: 'Sub Sku', icon: 'fa-history', route: '/dashboard/sub-sku' },
    { label: 'Deletes', icon: 'fa-history', route: '/dashboard/deletes-approval', permission: 'ACCESS_DELETES' },
    { label: 'SKU History', icon: 'fa-history', route: '/dashboard/sku-history' },
    { label: 'Raw Material', icon: 'fa-history', route: '/dashboard/raw_material' },
  ]);

  isSidebarCollapsed = signal(false);

  toggleSidebar(): void {
    this.isSidebarCollapsed.update(val => !val);
  }

  onRoleSwitch(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.rbacService.setRole(target.value as UserRole);
  }
}