import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { NotificationCenterService } from '../../features/notifications/services/notification-center.service';
import { AdminLayoutComponent } from './admin-layout.component';

@Component({ template: '' })
class PlaceholderComponent {}

describe('admin navigation', () => {
  const user = new BehaviorSubject({ name: 'Admin', platformRole: 'ADMIN' });

  beforeEach(() => {
    user.next({ name: 'Admin', platformRole: 'ADMIN' });
    TestBed.configureTestingModule({
      imports: [AdminLayoutComponent],
      providers: [
        provideRouter([
          { path: 'admin/payments', component: PlaceholderComponent },
          { path: 'admin/events', component: PlaceholderComponent },
        ]),
        { provide: AuthService, useValue: { currentUser$: user.asObservable(), getCurrentUserSnapshot: () => user.value, logout: () => {} } },
        { provide: NotificationCenterService, useValue: { unreadCount: signal(2) } },
      ],
    });
    TestBed.overrideComponent(AdminLayoutComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
  });

  it('opens the current section and closes the mobile menu after navigation', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/admin/payments');
    const fixture = TestBed.createComponent(AdminLayoutComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const finance = fixture.nativeElement.querySelector('details:has(a[href="/admin/payments"])') as HTMLDetailsElement;
    expect(finance.open).toBe(true);
    const toggle: HTMLButtonElement = fixture.nativeElement.querySelector('.menu-toggle');
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    await router.navigateByUrl('/admin/events');
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(fixture.nativeElement.textContent).toContain('Système');
    expect(fixture.nativeElement.querySelector('.summary-badge').textContent).toContain('2');
  });

  it('keeps super-admin links restricted to that role', () => {
    const fixture = TestBed.createComponent(AdminLayoutComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a[href="/admin/catalog-sales"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="/admin/product-requests/assignment"]')).toBeNull();
    user.next({ name: 'Admin', platformRole: 'SUPER_ADMIN' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a[href="/admin/catalog-sales"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('a[href="/admin/product-requests/assignment"]')).toBeTruthy();
  });
});
