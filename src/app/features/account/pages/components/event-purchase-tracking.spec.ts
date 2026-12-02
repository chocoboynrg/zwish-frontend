import { TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { UserEventView } from '../../../events/services/events.service';
import { EventWishlistSectionComponent } from './event-wishlist-section.component';

describe('event purchase tracking', () => {
  it('displays the public status and dates without supplier information', () => {
    TestBed.configureTestingModule({ imports: [EventWishlistSectionComponent] });
    TestBed.overrideComponent(EventWishlistSectionComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
    const item: UserEventView['wishlist'][number] = {
      id: 1, name: 'Cadeau', imageUrl: null, price: 100, quantity: 1,
      targetAmount: 100, fundedAmount: 100, remainingAmount: 0,
      fundingStatus: 'FUNDED', reservationMode: 'NONE', isReserved: false,
      purchaseTracking: {
        status: 'OUT_FOR_DELIVERY', orderedAt: '2026-11-01T10:00:00Z',
        receivedAt: '2026-11-02T10:00:00Z', outForDeliveryAt: '2026-11-03T10:00:00Z',
        deliveredAt: null,
      },
    };
    const fixture = TestBed.createComponent(EventWishlistSectionComponent);
    fixture.componentInstance.filteredWishlist = [item];
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('en cours de livraison');
    expect(text).toContain('Reçu chez Zwish');
    expect(text).toContain('Départ en livraison');
    expect(text).not.toContain('Fournisseur');
  });
});
