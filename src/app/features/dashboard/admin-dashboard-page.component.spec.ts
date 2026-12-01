import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { AdminDashboardPageComponent } from './admin-dashboard-page.component';

describe('admin dashboard', () => {
  it('reports loading failures and retries with the total of displayed chart days', () => {
    TestBed.configureTestingModule({
      imports: [AdminDashboardPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    TestBed.overrideComponent(AdminDashboardPageComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(AdminDashboardPageComponent);
    fixture.detectChanges();
    http.expectOne((r) => r.url.endsWith('/dashboard/admin')).flush(null, { status: 503, statusText: 'Unavailable' });
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Impossible de charger');
    fixture.nativeElement.querySelector('[role="alert"] button').click();
    http.expectOne((r) => r.url.endsWith('/dashboard/admin')).flush({
      data: {
        summary: { totalUsers: 0, newUsersLast7Days: 0, succeededPaymentsAmount: 9999, succeededPayments: 0,
          conversionRate: 0, confirmedContributions: 0, totalEvents: 0, totalWishlists: 0,
          totalWishlistItems: 0, anomaliesCount: 2 },
        analytics: { revenueByDay: [
          { date: '2026-01-01', amount: 100 },
          { date: '2026-01-02', amount: 200 },
        ] },
        latestPayments: [],
      },
    });
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(fixture.componentInstance.revenuePeriodTotal).toBe(300);
    expect(fixture.nativeElement.querySelector('a[href="/admin/reconciliation"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    http.verify();
  });
});
