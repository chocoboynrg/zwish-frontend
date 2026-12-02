import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { PaymentsService } from '../../payments/services/payments.service';
import { DeliveryOptionsService } from '../services/delivery-options.service';
import { DeliverySelectionPageComponent } from './delivery-selection-page.component';

describe('delivery selection loading', () => {
  const service = { getItemOptions: vi.fn(), getSelection: vi.fn() };

  beforeEach(() => {
    service.getItemOptions.mockReturnValue(of({ allOptions: [], enabledOptionIds: [] }));
    service.getSelection.mockReturnValue(throwError(() => new Error('unavailable')));
    TestBed.configureTestingModule({
      imports: [DeliverySelectionPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } },
        { provide: DeliveryOptionsService, useValue: service },
        { provide: PaymentsService, useValue: {} },
        { provide: AuthService, useValue: { hasAdminRole: () => false } },
        { provide: ToastService, useValue: { error: vi.fn() } },
      ],
    });

    TestBed.overrideComponent(DeliverySelectionPageComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
  });

  it('shows the delivery option amount without a fee warning', () => {
    const fixture = TestBed.createComponent(DeliverySelectionPageComponent);
    fixture.componentInstance.showPaymentModal.set(true);
    fixture.componentInstance.pendingPaymentAmount.set(500);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Montant des options hors frais de paiement');
    expect(fixture.nativeElement.textContent).not.toContain('Des frais de paiement peuvent s’ajouter');
    expect(fixture.componentInstance.pendingPaymentAmount()).toBe(500);
    fixture.destroy();
  });

  it('does not present a failed selection request as an empty list and allows retry', () => {
    const fixture = TestBed.createComponent(DeliverySelectionPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Impossible de charger les options');
    expect(fixture.nativeElement.textContent).not.toContain('Aucune option de livraison');
    service.getSelection.mockReturnValue(of(null));
    fixture.nativeElement.querySelector('[role="alert"] button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aucune option de livraison disponible');
  });
});
