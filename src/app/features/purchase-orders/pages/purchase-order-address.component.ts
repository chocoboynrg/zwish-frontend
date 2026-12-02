import { Component, Input, inject, signal } from '@angular/core';
import { ResolvedDeliveryAddress } from '../../events/services/delivery-address.service';
import { PurchaseOrdersService } from '../services/purchase-orders.service';

@Component({
  selector: 'app-purchase-order-address',
  standalone: true,
  template: `
    <div class="delivery">
      <button type="button" (click)="toggle()" [attr.aria-expanded]="open()">
        {{ open() ? 'Masquer la livraison' : 'Voir l’adresse de livraison' }}
      </button>
      @if (open()) {
        @if (loading()) { <p role="status">Chargement…</p> }
        @else if (error()) { <p role="alert">Impossible de charger l'adresse.</p><button type="button" (click)="load()">Réessayer</button> }
        @else if (details()?.address; as address) {
          <p><strong>{{ address.recipient }}</strong><br />{{ address.phone }}<br />{{ address.address }}<br />{{ address.city }}</p>
          @if (address.instructions) { <p>Instructions : {{ address.instructions }}</p> }
          <p>Adresse {{ details()?.source === 'item' ? 'spécifique au cadeau' : 'commune à l’événement' }}.
            Vérifiez-la avant l'expédition : elle peut être modifiée par l'organisateur.</p>
        } @else {
          <p>Aucune adresse enregistrée. Contacter l'organisateur pour un traitement manuel.</p>
        }
      }
    </div>
  `,
  styles: [`
    .delivery { padding: 14px 18px; border-top: 1px solid #e5e7eb; font-size: .85rem; }
    button { border: 0; background: transparent; padding: 4px 0; color: #3730a3; font: inherit; font-weight: 700; cursor: pointer; }
    p { line-height: 1.5; color: #475569; white-space: pre-line; overflow-wrap: anywhere; }
    [role=alert] { color: #b91c1c; }
  `],
})
export class PurchaseOrderAddressComponent {
  @Input({ required: true }) orderId!: number;
  private readonly service = inject(PurchaseOrdersService);
  readonly open = signal(false);
  readonly loading = signal(false);
  readonly error = signal(false);
  readonly details = signal<ResolvedDeliveryAddress | null>(null);

  toggle(): void {
    this.open.update(open => !open);
    if (this.open()) this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.service.getDeliveryAddress(this.orderId).subscribe({
      next: result => { this.details.set(result); this.loading.set(false); },
      error: () => { this.error.set(true); this.loading.set(false); },
    });
  }
}
