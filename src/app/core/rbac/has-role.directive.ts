import { Directive, Input, TemplateRef, ViewContainerRef, inject, effect } from '@angular/core';
import { RbacService } from './rbac.service';
import { UserRole } from './rbac.types';

@Directive({
  selector: '[hasRole]',
  standalone: true
})
export class HasRoleDirective {
  private templateRef = inject(TemplateRef<unknown>);
  private viewContainer = inject(ViewContainerRef);
  private rbacService = inject(RbacService);

  private allowedRoles: UserRole[] = [];
  private hasView = false;

  @Input('hasRole')
  set role(val: UserRole | UserRole[]) {
    this.allowedRoles = Array.isArray(val) ? val : [val];
    this.updateView();
  }

  constructor() {
    effect(() => {
      this.rbacService.currentRole();
      this.updateView();
    });
  }

  private updateView(): void {
    if (this.allowedRoles.length === 0) {
      if (!this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      }
      return;
    }

    const isMatch = this.rbacService.hasRole(this.allowedRoles);

    if (isMatch && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!isMatch && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}
