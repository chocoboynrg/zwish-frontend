import { Component, Input, OnChanges, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PurchaseDetails, PurchaseOrder } from '../models/purchase-order.model';
import { PurchaseOrdersService } from '../services/purchase-orders.service';

@Component({
  selector: 'app-purchase-order-details',
  standalone: true,
  imports: [FormsModule],
  template: `
    <details class="details">
      <summary>Approvisionnement et paiement fournisseur</summary>
      <p>Informations internes. L’achat et le paiement sont effectués hors de Zwish.</p>
      <form (ngSubmit)="save()">
        <fieldset [disabled]="saving()">
          <label [for]="'method-' + order.id">Mode d'achat</label>
          <select [id]="'method-' + order.id" name="method" [(ngModel)]="details.purchaseMethod">
            <option [ngValue]="null">Non renseigné</option>
            <option value="LOCAL">Achat sur place</option><option value="ONLINE">Achat en ligne</option>
          </select>
          <label [for]="'origin-' + order.id">Provenance</label>
          <select [id]="'origin-' + order.id" name="origin" [(ngModel)]="details.purchaseOrigin">
            <option [ngValue]="null">Non renseignée</option>
            <option value="LOCAL">Locale</option><option value="FOREIGN">Étranger</option>
          </select>
          <label [for]="'supplier-' + order.id">Fournisseur ou magasin</label>
          <input [id]="'supplier-' + order.id" name="supplier" [(ngModel)]="details.supplier" maxlength="200" />
          <label [for]="'reference-' + order.id">Référence fournisseur</label>
          <input [id]="'reference-' + order.id" name="reference" [(ngModel)]="details.supplierReference" maxlength="200" />
          <label [for]="'payment-' + order.id">Paiement fournisseur</label>
          <select [id]="'payment-' + order.id" name="payment" [(ngModel)]="details.supplierPayment">
            <option [ngValue]="null">Non renseigné</option>
            <option value="UNPAID">À payer</option><option value="PAID">Payé</option>
          </select>
          @if (details.supplierPayment === 'PAID') {
            <label [for]="'paid-date-' + order.id">Date du paiement (facultatif)</label>
            <input [id]="'paid-date-' + order.id" name="paidDate" type="date" [(ngModel)]="details.supplierPaidDate" />
          }
          <label [for]="'expected-' + order.id">Arrivée prévue chez Zwish</label>
          <input [id]="'expected-' + order.id" name="expected" type="date" [(ngModel)]="details.expectedReceiptDate" />
        </fieldset>
        <button type="submit" [disabled]="saving()">{{ saving() ? 'Enregistrement…' : 'Enregistrer les détails' }}</button>
        @if (error()) { <p role="alert">{{ error() }}</p> }
        @if (saved()) { <p role="status">Détails enregistrés.</p> }
      </form>
    </details>
  `,
  styles: [`
    .details { margin: 0 16px 12px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 10px; }
    summary { cursor: pointer; font-weight: 700; }
    p { font-size: .85rem; color: #475569; }
    fieldset { display: grid; gap: 6px; border: 0; padding: 0; min-width: 0; }
    label { margin-top: 6px; font-size: .85rem; font-weight: 600; }
    input, select { box-sizing: border-box; width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 7px; font: inherit; }
    button { margin-top: 12px; padding: 9px 12px; border: 0; border-radius: 8px; background: #1d4ed8; color: white; font: inherit; cursor: pointer; }
    button:disabled { opacity: .5; }
    [role=alert] { color: #b91c1c; }
  `],
})
export class PurchaseOrderDetailsComponent implements OnChanges {
  @Input({ required: true }) order!: PurchaseOrder;
  private readonly service = inject(PurchaseOrdersService);
  readonly saving = signal(false);
  readonly saved = signal(false);
  readonly error = signal('');
  details!: PurchaseDetails;

  ngOnChanges(): void {
    this.details = {
      purchaseMethod: this.order.purchaseMethod,
      purchaseOrigin: this.order.purchaseOrigin,
      supplier: this.order.supplier,
      supplierReference: this.order.supplierReference,
      supplierPayment: this.order.supplierPayment,
      supplierPaidDate: this.order.supplierPaidDate,
      expectedReceiptDate: this.order.expectedReceiptDate,
    };
  }

  save(): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.saved.set(false);
    this.error.set('');
    const payload: PurchaseDetails = {
      ...this.details,
      supplier: this.details.supplier?.trim() || null,
      supplierReference: this.details.supplierReference?.trim() || null,
      supplierPaidDate: this.details.supplierPayment === 'PAID' ? this.details.supplierPaidDate || null : null,
      expectedReceiptDate: this.details.expectedReceiptDate || null,
    };
    this.service.updatePurchaseDetails(this.order.id, payload).subscribe({
      next: updated => {
        Object.assign(this.order, updated);
        this.details = payload;
        this.saving.set(false);
        this.saved.set(true);
      },
      error: () => {
        this.saving.set(false);
        this.error.set("Impossible d'enregistrer les détails d'achat.");
      },
    });
  }
}
