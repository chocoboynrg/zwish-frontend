import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { PaymentDetailPageComponent } from './payment-detail-page.component';
import { MyPaymentsPageComponent } from './my-payments-page.component';

describe('payment pages', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MyPaymentsPageComponent, PaymentDetailPageComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: new Map([['id', '1']]) } } },
      ],
    });
    TestBed.overrideComponent(PaymentDetailPageComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('paginates the filtered history and distinguishes loading failures from empty results', () => {
    const fixture = TestBed.createComponent(MyPaymentsPageComponent);
    fixture.detectChanges();
    const initial = http.expectOne((request) =>
      request.url.endsWith('/payments/me') && request.params.get('page') === '1',
    );
    initial.flush({ data: { items: [], total: 0 } });

    fixture.componentInstance.selectFilter('IN_PROGRESS');
    const first = http.expectOne((request) =>
      request.params.get('statusGroup') === 'PENDING' && request.params.get('page') === '1',
    );
    first.flush({
      data: {
        items: [{ id: 1, status: 'INITIATED', amount: 10, currencyCode: 'XOF' }],
        total: 12,
      },
    });
    expect(fixture.componentInstance.totalPages()).toBe(2);
    fixture.componentInstance.changePage(2);
    const second = http.expectOne((request) =>
      request.params.get('statusGroup') === 'PENDING' && request.params.get('page') === '2',
    );
    second.flush({
      data: {
        items: [{ id: 2, status: 'PENDING', amount: 20, currencyCode: 'XOF' }],
        total: 12,
      },
    });
    expect(fixture.componentInstance.payments()[0].status).toBe('PENDING');

    fixture.componentInstance.selectFilter('FAILED');
    http.expectOne((request) =>
      request.params.get('status') === 'FAILED' && request.params.get('page') === '1',
    ).flush('Unavailable', { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Impossible de charger les paiements');
    expect(fixture.nativeElement.textContent).not.toContain('Aucun paiement');
    fixture.destroy();
  });

  it('shows the item and event link for a failed payment', () => {
    const fixture = TestBed.createComponent(PaymentDetailPageComponent);
    fixture.detectChanges();
    http.expectOne((request) => request.url.endsWith('/payments/1')).flush({
      data: {
        item: {
          id: 1,
          status: 'FAILED',
          provider: 'FEDAPAY',
          amount: 10,
          currencyCode: 'XOF',
          createdAt: '2026-01-01T00:00:00Z',
          contribution: {
            id: 2,
            status: 'FAILED',
            amount: 10,
            event: { id: 3, title: 'Anniversaire' },
            wishlistItem: { id: 4, name: 'Cadeau' },
          },
        },
      },
    });
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Cadeau');
    expect(text).toContain('Ce paiement a échoué');
    expect(fixture.nativeElement.querySelector('a[href="/app/events/3"]')).toBeTruthy();
    fixture.destroy();
  });

  it('shows the pending FedaPay payment link without a fee warning', () => {
    const fixture = TestBed.createComponent(PaymentDetailPageComponent);
    fixture.detectChanges();
    http.expectOne((request) => request.url.endsWith('/payments/1')).flush({
      data: { item: {
        id: 1, status: 'INITIATED', provider: 'FEDAPAY', amount: 500,
        currencyCode: 'XOF', createdAt: '2026-01-01T00:00:00Z',
        paymentUrl: 'https://sandbox.fedapay.com/example',
      } },
    });
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Finaliser le paiement');
    expect(fixture.nativeElement.textContent).not.toContain('Des frais de paiement peuvent s’ajouter');
    fixture.destroy();
  });
});
