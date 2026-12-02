import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { PurchaseOrdersService } from '../services/purchase-orders.service';
import { PurchaseOrderAddressComponent } from './purchase-order-address.component';

describe('admin order delivery address', () => {
  const service = { getDeliveryAddress: vi.fn() };
  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [PurchaseOrderAddressComponent],
      providers: [{ provide: PurchaseOrdersService, useValue: service }],
    });
  });

  it('distinguishes a missing address from a loading failure', () => {
    service.getDeliveryAddress.mockReturnValue(throwError(() => new Error('unavailable')));
    const fixture = TestBed.createComponent(PurchaseOrderAddressComponent);
    fixture.componentInstance.orderId = 3;
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("Impossible de charger l'adresse");
    expect(fixture.nativeElement.textContent).not.toContain('Aucune adresse enregistrée');
    service.getDeliveryAddress.mockReturnValue(of({ address: null, source: null }));
    fixture.nativeElement.querySelector('[role=alert] + button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Contacter l\'organisateur');
  });

  it('displays the effective address and its source', () => {
    service.getDeliveryAddress.mockReturnValue(of({
      address: { recipient: 'Marie', phone: '123', address: 'Rue A', city: 'Cotonou' },
      source: 'item',
    }));
    const fixture = TestBed.createComponent(PurchaseOrderAddressComponent);
    fixture.componentInstance.orderId = 3;
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    expect(service.getDeliveryAddress).toHaveBeenCalledWith(3);
    expect(fixture.nativeElement.textContent).toContain('Marie');
    expect(fixture.nativeElement.textContent).toContain('spécifique au cadeau');
  });
});
