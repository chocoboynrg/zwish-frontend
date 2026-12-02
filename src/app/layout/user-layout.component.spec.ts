import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../core/services/auth.service';
import { NotificationCenterService } from '../features/notifications/services/notification-center.service';
import { NotificationsService } from '../features/notifications/services/notifications.service';
import { UserLayoutComponent } from './user-layout.component';

describe('user navigation', () => {
  const user = new BehaviorSubject({ name: 'Test', email: 'test@example.test', platformRole: 'USER' });

  beforeEach(() => {
    user.next({ name: 'Test', email: 'test@example.test', platformRole: 'USER' });
    TestBed.configureTestingModule({
      imports: [UserLayoutComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { currentUser$: user.asObservable(), logout: () => {} } },
        {
          provide: NotificationCenterService,
          useValue: {
            unreadCount: signal(0),
            notifications: signal([]),
            loadUnreadCount: () => {},
            loadNotifications: () => {},
          },
        },
        { provide: NotificationsService, useValue: {} },
      ],
    });
    TestBed.overrideComponent(UserLayoutComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
  });

  it('exposes all key client destinations in the mobile menu and closes it on navigation', () => {
    const fixture = TestBed.createComponent(UserLayoutComponent);
    fixture.detectChanges();
    const menuButton: HTMLButtonElement = fixture.nativeElement.querySelector('.hamburger');
    const menu: HTMLElement = fixture.nativeElement.querySelector('#user-mobile-nav');
    expect(menuButton.getAttribute('aria-expanded')).toBe('false');
    expect(menu.hasAttribute('inert')).toBe(true);

    menuButton.click();
    fixture.detectChanges();
    expect(menuButton.getAttribute('aria-expanded')).toBe('true');
    expect(menu.hasAttribute('inert')).toBe(false);
    for (const path of ['/app/events', '/app/contributions', '/app/payments', '/app/reservations',
      '/app/jackpot', '/catalog', '/app/product-requests', '/app/profile']) {
      expect(menu.querySelector(`a[href="${path}"]`)).toBeTruthy();
    }
    expect(Array.from(menu.querySelectorAll('a')).slice(0, 3).map(link => link.getAttribute('href')))
      .toEqual(['/app', '/app/events', '/catalog']);
    expect(menu.querySelector('a[href="/admin"]')).toBeNull();
    const paymentsLink = menu.querySelector('a[href="/app/payments"]')!;
    paymentsLink.addEventListener('click', (event) => event.preventDefault(), { once: true });
    paymentsLink.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }),
    );
    fixture.detectChanges();
    expect(menuButton.getAttribute('aria-expanded')).toBe('false');
    fixture.destroy();
  });

  it('offers the administration link only for administrators', () => {
    user.next({ name: 'Test', email: 'test@example.test', platformRole: 'ADMIN' });
    const fixture = TestBed.createComponent(UserLayoutComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#user-mobile-nav a[href="/admin"]')).toBeTruthy();
    fixture.destroy();
  });

  it('provides an accessible account menu toggle', () => {
    const fixture = TestBed.createComponent(UserLayoutComponent);
    fixture.detectChanges();
    const toggle: HTMLButtonElement = fixture.nativeElement.querySelector('.avatar-button');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelector('.profile-dropdown a[href="/app/payments"]')).toBeTruthy();
    fixture.destroy();
  });
});
