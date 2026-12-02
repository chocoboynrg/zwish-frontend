import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { AdminPaymentsService } from '../services/admin-payments.service';
import { PaymentDetailAdminPageComponent } from './payment-detail-admin-page.component';

describe('admin jackpot payment verification', () => {
  const payment = {
    id: 5, provider: 'FEDAPAY', providerTransactionId: '123', status: 'INITIATED',
    amount: 500, currencyCode: 'XOF', paymentMethod: 'MOBILE_MONEY',
    jackpot: { id: 2, title: 'Projet' }, contribution: null, payer: null, webhooks: [],
    createdAt: '2026-01-01T00:00:00Z',
  };
  const service = {
    getPaymentById: vi.fn(),
    getWebhooks: vi.fn(),
    verifyJackpotProvider: vi.fn(),
  };
  const auth = { hasSuperAdminRole: vi.fn() };
  const toast = { error: vi.fn(), success: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();
    service.getPaymentById.mockReturnValue(of(payment));
    service.getWebhooks.mockReturnValue(of({ items: [], total: 0, summary: { totalCount: 0, limit: 20 } }));
    auth.hasSuperAdminRole.mockReturnValue(true);
    TestBed.configureTestingModule({
      imports: [PaymentDetailAdminPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '5' } } } },
        { provide: AdminPaymentsService, useValue: service },
        { provide: AuthService, useValue: auth },
        { provide: ToastService, useValue: toast },
      ],
    });
  });

  it('verifies and reloads a transaction for a super-admin', () => {
    service.verifyJackpotProvider.mockReturnValue(of({ providerStatus: 'approved', paymentStatus: 'SUCCEEDED' }));
    const fixture = TestBed.createComponent(PaymentDetailAdminPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Vérifier auprès de FedaPay');
    fixture.componentInstance.verifyProvider();
    fixture.detectChanges();
    expect(service.verifyJackpotProvider).toHaveBeenCalledWith(5);
    expect(service.getPaymentById).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.textContent).toContain('FedaPay : approved');
  });

  it('surfaces provider errors and does not offer verification to regular admins', () => {
    auth.hasSuperAdminRole.mockReturnValue(false);
    const fixture = TestBed.createComponent(PaymentDetailAdminPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Vérifier auprès de FedaPay');
    service.verifyJackpotProvider.mockReturnValue(throwError(() => new Error('unavailable')));
    fixture.componentInstance.verifyProvider();
    expect(toast.error).toHaveBeenCalledWith('Vérification FedaPay impossible. Aucun changement confirmé.');
    expect(fixture.componentInstance.actionLoading()).toBe(false);
  });

  it('hides the action without a transaction ID and requests manual investigation', () => {
    service.getPaymentById.mockReturnValue(of({ ...payment, providerTransactionId: null }));
    const fixture = TestBed.createComponent(PaymentDetailAdminPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('une recherche manuelle est nécessaire');
    expect(fixture.nativeElement.textContent).not.toContain('Vérifier auprès de FedaPay');
  });

  it('prevents a second verification while the first is running', () => {
    const pending = new Subject<{ providerStatus: string; paymentStatus: string }>();
    service.verifyJackpotProvider.mockReturnValue(pending);
    const fixture = TestBed.createComponent(PaymentDetailAdminPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.verifyProvider();
    fixture.componentInstance.verifyProvider();
    fixture.detectChanges();
    expect(service.verifyJackpotProvider).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.querySelector('.card .btn-success').disabled).toBe(true);
    pending.next({ providerStatus: 'pending', paymentStatus: 'PENDING' });
    expect(fixture.componentInstance.actionLoading()).toBe(false);
  });
});
