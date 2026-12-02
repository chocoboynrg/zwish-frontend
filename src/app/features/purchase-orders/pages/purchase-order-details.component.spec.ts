import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { PurchaseOrder } from '../models/purchase-order.model';
import { PurchaseOrdersService } from '../services/purchase-orders.service';
import { PurchaseOrderDetailsComponent } from './purchase-order-details.component';

describe('admin purchase details', () => {
  const service = { updatePurchaseDetails: vi.fn() };
  const order: PurchaseOrder = {
    id: 1, itemName: 'Cadeau', status: 'ORDERED', totalAmount: 100,
    currencyCode: 'XOF', quantity: 1, adminNotes: null,
    event: { id: 2, title: 'Fête' }, wishlistItem: null, catalogProduct: null,
    orderedAt: null, receivedAt: null, outForDeliveryAt: null, deliveredAt: null,
    createdAt: '', updatedAt: '', purchaseMethod: null, purchaseOrigin: null,
    supplier: null, supplierReference: null, supplierPayment: null,
    supplierPaidDate: null, expectedReceiptDate: null,
  };
  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [PurchaseOrderDetailsComponent],
      providers: [{ provide: PurchaseOrdersService, useValue: service }],
    });
  });

  it('saves sourcing and payment without retaining a date for an unpaid supplier', () => {
    service.updatePurchaseDetails.mockReturnValue(of({ ...order }));
    const fixture = TestBed.createComponent(PurchaseOrderDetailsComponent);
    fixture.componentRef.setInput('order', { ...order });
    fixture.detectChanges();
    fixture.componentInstance.details.purchaseMethod = 'ONLINE';
    fixture.componentInstance.details.purchaseOrigin = 'FOREIGN';
    fixture.componentInstance.details.supplierPayment = 'UNPAID';
    fixture.componentInstance.details.supplierPaidDate = '2026-12-01';
    fixture.componentInstance.save();
    expect(service.updatePurchaseDetails).toHaveBeenCalledWith(1, expect.objectContaining({
      purchaseMethod: 'ONLINE', purchaseOrigin: 'FOREIGN', supplierPayment: 'UNPAID', supplierPaidDate: null,
    }));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Détails enregistrés');
  });

  it('shows an error when saving fails', () => {
    service.updatePurchaseDetails.mockReturnValue(throwError(() => new Error('unavailable')));
    const fixture = TestBed.createComponent(PurchaseOrderDetailsComponent);
    fixture.componentRef.setInput('order', { ...order });
    fixture.detectChanges();
    fixture.componentInstance.save();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('Impossible');
  });
});
