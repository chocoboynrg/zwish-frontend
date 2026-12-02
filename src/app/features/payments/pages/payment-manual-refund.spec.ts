import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { AdminPaymentsService } from '../services/admin-payments.service';
import { PaymentDetailAdminPageComponent } from './payment-detail-admin-page.component';

describe('manual refund administration', () => {
  const payment = {
    id: 8, provider: 'FEDAPAY', providerTransactionId: '123', status: 'SUCCEEDED',
    amount: 500, currencyCode: 'XOF', paymentMethod: 'MOBILE_MONEY',
    jackpot: { id: 2, title: 'Projet' }, contribution: null, payer: null, webhooks: [],
    createdAt: '2026-01-01T00:00:00Z', manualRefundPending: false,
  };
  const api = {
    getPaymentById: vi.fn(), getWebhooks: vi.fn(), prepareManualRefund: vi.fn(),
    cancelManualRefund: vi.fn(), completeManualRefund: vi.fn(),
  };
  const auth = { hasSuperAdminRole: vi.fn() };
  const toast = { error: vi.fn(), success: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();
    api.getPaymentById.mockReturnValue(of(payment));
    api.getWebhooks.mockReturnValue(of({ items: [], total: 0, summary: { totalCount: 0, limit: 20 } }));
    auth.hasSuperAdminRole.mockReturnValue(true);
    TestBed.configureTestingModule({
      imports: [PaymentDetailAdminPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '8' } } } },
        { provide: AdminPaymentsService, useValue: api },
        { provide: AuthService, useValue: auth },
        { provide: ToastService, useValue: toast },
      ],
    });
  });

  it('only offers preparation to the super-admin', () => {
    auth.hasSuperAdminRole.mockReturnValue(false);
    const fixture = TestBed.createComponent(PaymentDetailAdminPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Préparer un remboursement manuel');
  });

  it('prepares without claiming a transfer and reloads the detail', () => {
    api.prepareManualRefund.mockReturnValue(of({}));
    const fixture = TestBed.createComponent(PaymentDetailAdminPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.openManualRefund('prepare');
    fixture.componentInstance.manualRefundValue = ' Annulation ';
    fixture.componentInstance.submitManualRefund();
    expect(api.prepareManualRefund).not.toHaveBeenCalled();
    fixture.componentInstance.manualRefundConfirmed = true;
    fixture.componentInstance.submitManualRefund();
    expect(api.prepareManualRefund).toHaveBeenCalledWith(8, 'Annulation');
    expect(api.getPaymentById).toHaveBeenCalledTimes(2);
    expect(toast.success).toHaveBeenCalledWith('Dossier mis à jour. Aucun transfert n’a été effectué par Zwish.');
  });

  it('requires explicit confirmation and a reference before recording', () => {
    api.getPaymentById.mockReturnValue(of({ ...payment, manualRefundPending: true }));
    api.completeManualRefund.mockReturnValue(of({}));
    const fixture = TestBed.createComponent(PaymentDetailAdminPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("Montant à l'ombre");
    expect(fixture.nativeElement.textContent).not.toContain('Abandonner la préparation');
    fixture.componentInstance.openManualRefund('complete');
    fixture.componentInstance.manualRefundValue = 'REF-123';
    fixture.componentInstance.submitManualRefund();
    expect(api.completeManualRefund).not.toHaveBeenCalled();
    fixture.componentInstance.manualRefundConfirmed = true;
    fixture.componentInstance.submitManualRefund();
    expect(api.completeManualRefund).toHaveBeenCalledWith(8, 'REF-123');
  });

  it('shows an error when preparation fails', () => {
    api.prepareManualRefund.mockReturnValue(throwError(() => ({ error: { message: 'Commande déjà effectuée' } })));
    const fixture = TestBed.createComponent(PaymentDetailAdminPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.openManualRefund('prepare');
    fixture.componentInstance.manualRefundValue = 'Annulation';
    fixture.componentInstance.manualRefundConfirmed = true;
    fixture.componentInstance.submitManualRefund();
    expect(toast.error).toHaveBeenCalledWith('Commande déjà effectuée');
    expect(fixture.componentInstance.actionLoading()).toBe(false);
  });
});
