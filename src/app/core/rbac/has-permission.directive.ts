import { Directive, Input, TemplateRef, ViewContainerRef, inject, effect } from '@angular/core';
import { RbacService } from './rbac.service';
import { Permission } from './rbac.types';

@Directive({
  selector: '[hasPermission]',
  standalone: true
})
export class HasPermissionDirective {
  private templateRef = inject(TemplateRef<unknown>);
  private viewContainer = inject(ViewContainerRef);
  private rbacService = inject(RbacService);

  private requiredPermissions: Permission[] = [];
  private hasView = false;

  @Input('hasPermission')
  set permission(val: Permission | Permission[]) {
    this.requiredPermissions = Array.isArray(val) ? val : [val];
    this.updateView();
  }

  constructor() {
    // React to reactive role changes via signal effect
    effect(() => {
      // Accessing currentRole establishes dependency tracking
      this.rbacService.currentRole();
      this.updateView();
    });
  }

  private updateView(): void {
    if (this.requiredPermissions.length === 0) {
      if (!this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      }
      return;
    }

    const isPermitted = this.rbacService.hasAnyPermission(this.requiredPermissions);

    if (isPermitted && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!isPermitted && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}
