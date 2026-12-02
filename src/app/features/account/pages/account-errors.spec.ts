import { NO_ERRORS_SCHEMA, importProvidersFrom } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Clock, LucideAngularModule, XCircle } from 'lucide-angular';
import { MyContributionsPageComponent } from './my-contributions-page.component';
import { MyDashboardPageComponent } from './my-dashboard-page.component';
import { MyEventsPageComponent } from './my-events-page.component';

describe('account loading errors', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MyContributionsPageComponent, MyDashboardPageComponent, MyEventsPageComponent],
      providers: [
        provideRouter([]), provideHttpClient(), provideHttpClientTesting(),
        importProvidersFrom(LucideAngularModule.pick({ Clock, XCircle })),
      ],
    });
    for (const component of [MyContributionsPageComponent, MyDashboardPageComponent, MyEventsPageComponent]) {
      TestBed.overrideComponent(component, {
        remove: { imports: [LucideAngularModule] },
        add: { schemas: [NO_ERRORS_SCHEMA] },
      });
    }
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('shows an error instead of an empty contributions list and can retry', () => {
    const fixture = TestBed.createComponent(MyContributionsPageComponent);
    fixture.detectChanges();
    http.expectOne((r) => r.url.endsWith('/contributions/me'))
      .flush(null, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Impossible de charger vos contributions');
    expect(fixture.nativeElement.textContent).not.toContain('Aucune contribution');
    fixture.componentInstance.load();
    http.expectOne((r) => r.url.endsWith('/contributions/me')).flush({ data: { items: [], total: 0 } });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aucune contribution');
  });

  it('displays the countdown for an awaiting contribution with an expiry', () => {
    const fixture = TestBed.createComponent(MyContributionsPageComponent);
    fixture.detectChanges();
    http.expectOne((r) => r.url.endsWith('/contributions/me')).flush({
      data: {
        items: [{
          id: 1, amount: 10, currencyCode: 'XOF', status: 'AWAITING_PAYMENT',
          createdAt: '2026-01-01T00:00:00Z',
          payment: { id: 1, status: 'INITIATED', expiresAt: '2099-01-01T00:00:00Z' },
        }],
        total: 1,
      },
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-countdown-timer')).toBeTruthy();
    fixture.destroy();
  });

  it('lets a keyboard user open a contribution detail', () => {
    const fixture = TestBed.createComponent(MyContributionsPageComponent);
    fixture.detectChanges();
    http.expectOne((r) => r.url.endsWith('/contributions/me')).flush({
      data: {
        items: [{
          id: 2, amount: 10, currencyCode: 'XOF', status: 'CONFIRMED',
          createdAt: '2026-01-01T00:00:00Z', wishlistItem: { title: 'Cadeau' },
        }],
        total: 1,
      },
    });
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('[role="button"][tabindex="0"]') as HTMLElement;
    expect(card.getAttribute('aria-label')).toContain('Cadeau');
    card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Détail de la contribution');
    fixture.destroy();
  });

  it('does not present failed contribution loading as a zero total or no contribution', () => {
    const fixture = TestBed.createComponent(MyEventsPageComponent);
    fixture.detectChanges();
    http.expectOne((r) => r.url.endsWith('/dashboard/me')).flush({
      data: { organizedEvents: [], joinedEvents: [{ id: 1, title: 'Anniversaire', eventDate: '2030-01-01' }] },
    });
    http.expectOne((r) => r.url.endsWith('/contributions/me'))
      .flush(null, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Impossible de charger vos contributions');
    expect(text).not.toContain("Vous n'avez pas encore contribué");
    expect(fixture.componentInstance.contributionsLoaded()).toBe(false);
  });

  it('shows a dashboard error rather than a blank page', () => {
    const fixture = TestBed.createComponent(MyDashboardPageComponent);
    fixture.detectChanges();
    http.expectOne((r) => r.url.endsWith('/dashboard/me'))
      .flush(null, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Impossible de charger votre tableau de bord');
    expect(fixture.nativeElement.querySelector('a[href="/app/events"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('a[href="/app/payments"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('a[href="/catalog"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.shortcuts a').getAttribute('href')).toBe('/catalog');
  });
});
