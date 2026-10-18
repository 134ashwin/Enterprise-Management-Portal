import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RbacService } from '../../../../core/rbac/rbac.service';

interface DeletionQueueItem {
  id: number;
  entityType: 'User' | 'Product SKU' | 'Customer' | 'Sales Order';
  title: string;
  details: string;
  requestedBy: string;
  requestedAt: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected';
}

@Component({
  selector: 'app-deletes-approval',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="deletes-container">
      <header class="page-header">
        <div class="flex items-center gap-3">
          <div class="icon-badge">
            <i class="fas fa-trash-restore"></i>
          </div>
          <div>
            <h1 class="page-title">Deletes Approval Queue</h1>
            <p class="page-subtitle">CEO &amp; Super-Admin exclusive authorization gateway for soft-deleted records</p>
          </div>
        </div>

        <div class="badge-role">
          <i class="fas fa-shield-alt mr-1 text-red-500"></i>
          <span>Authorized as {{ rbacService.currentRole() }}</span>
        </div>
      </header>

      <section class="queue-table-card">
        <div class="table-responsive">
          <table class="queue-table">
            <thead>
              <tr>
                <th>Entity Type</th>
                <th>Target Record</th>
                <th>Reason / Metadata</th>
                <th>Requested By</th>
                <th>Timestamp</th>
                <th>Status</th>
                <th class="text-right">Admin Action</th>
              </tr>
            </thead>
            <tbody>
              @for (item of queueItems(); track item.id) {
                <tr>
                  <td>
                    <span class="entity-pill" [ngClass]="item.entityType.toLowerCase().replace(' ', '-')">
                      {{ item.entityType }}
                    </span>
                  </td>
                  <td class="font-semibold text-white">{{ item.title }}</td>
                  <td class="text-neutral-400 text-xs">{{ item.details }}</td>
                  <td class="text-neutral-300 text-xs">{{ item.requestedBy }}</td>
                  <td class="text-neutral-500 text-xs">{{ item.requestedAt }}</td>
                  <td>
                    <span class="status-badge" [class.badge-pending]="item.status === 'Pending Approval'" [class.badge-approved]="item.status === 'Approved'">
                      {{ item.status }}
                    </span>
                  </td>
                  <td class="text-right">
                    @if (item.status === 'Pending Approval') {
                      <div class="flex items-center justify-end gap-2">
                        <button class="btn btn-sm btn-approve" (click)="approve(item.id)">
                          <i class="fas fa-check mr-1"></i> Approve
                        </button>
                        <button class="btn btn-sm btn-reject" (click)="reject(item.id)">
                          <i class="fas fa-times mr-1"></i> Restore
                        </button>
                      </div>
                    } @else {
                      <span class="text-xs text-neutral-500">Action Completed</span>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .deletes-container {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      color: #f3f4f6;
    }
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #1a1a1a;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 12px;
      padding: 1.25rem 1.5rem;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .icon-badge {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      background: rgba(229, 9, 20, 0.15);
      border: 1px solid rgba(229, 9, 20, 0.35);
      color: #e50914;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
    }
    .page-title {
      font-size: 1.4rem;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
    }
    .page-subtitle {
      font-size: 0.8rem;
      color: #9ca3af;
      margin: 0.2rem 0 0 0;
    }
    .badge-role {
      background: #141414;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 9999px;
      padding: 0.35rem 0.85rem;
      font-size: 0.75rem;
      font-weight: 600;
      color: #e50914;
    }
    .queue-table-card {
      background: #1a1a1a;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 12px;
      overflow: hidden;
    }
    .queue-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.825rem;
      th {
        background: #141414;
        padding: 0.85rem 1rem;
        color: #9ca3af;
        text-transform: uppercase;
        font-size: 0.725rem;
        font-weight: 700;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }
      td {
        padding: 0.85rem 1rem;
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        vertical-align: middle;
      }
    }
    .entity-pill {
      font-size: 0.7rem;
      font-weight: 700;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      background: rgba(255, 255, 255, 0.08);
      &.user { background: rgba(59, 130, 246, 0.2); color: #60a5fa; }
      &.product-sku { background: rgba(245, 158, 11, 0.2); color: #fbbf24; }
      &.customer { background: rgba(16, 185, 129, 0.2); color: #34d399; }
    }
    .status-badge {
      font-size: 0.7rem;
      font-weight: 600;
      padding: 0.2rem 0.5rem;
      border-radius: 9999px;
      &.badge-pending { background: rgba(245, 158, 11, 0.15); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.3); }
      &.badge-approved { background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); }
    }
    .btn-sm {
      padding: 0.3rem 0.65rem;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      border: 1px solid transparent;
      &.btn-approve { background: #059669; color: #fff; &:hover { background: #047857; } }
      &.btn-reject { background: #262626; border-color: rgba(255, 255, 255, 0.15); color: #9ca3af; &:hover { color: #fff; } }
    }
  `]
})
export class DeletesApprovalComponent implements OnInit {
  rbacService = inject(RbacService);

  queueItems = signal<DeletionQueueItem[]>([
    {
      id: 101,
      entityType: 'User',
      title: 'Amit Patel (amit.patel@dmello.com)',
      details: 'Employee departure - role de-provisioning',
      requestedBy: 'Kailash Choudhary (Admin)',
      requestedAt: '2026-10-18 10:15 AM',
      status: 'Pending Approval'
    },
    {
      id: 102,
      entityType: 'Product SKU',
      title: 'SKU-OLD-DISCONTINUED-99',
      details: 'Supplier discontinued batch run',
      requestedBy: 'Rohit Sharma (Sub-Admin)',
      requestedAt: '2026-10-17 04:30 PM',
      status: 'Pending Approval'
    }
  ]);

  ngOnInit(): void {}

  approve(id: number): void {
    this.queueItems.update(list => list.map(item => item.id === id ? { ...item, status: 'Approved' } : item));
  }

  reject(id: number): void {
    this.queueItems.update(list => list.map(item => item.id === id ? { ...item, status: 'Rejected' } : item));
  }
}
