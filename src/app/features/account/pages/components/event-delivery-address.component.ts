import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { map } from 'rxjs';
import { DeliveryAddress, DeliveryAddressService } from '../../../events/services/delivery-address.service';
import { UserEventWishlistItem } from '../../../events/services/events.service';

const emptyAddress = (): DeliveryAddress => ({ recipient: '', phone: '', address: '', city: '', instructions: '' });

@Component({
  selector: 'app-event-delivery-address',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="delivery" aria-labelledby="delivery-title">
      <h2 id="delivery-title">Livraison des cadeaux</h2>
      <p>Cette adresse privée est partagée avec l'équipe Zwish, pas avec les invités.
        Elle s'applique à vos cadeaux sauf si vous choisissez une adresse différente.</p>
      <p>Les options supplémentaires peuvent être payantes.</p>
      <label for="delivery-scope">Adresse à modifier</label>
      <select id="delivery-scope" [ngModel]="scope()" [disabled]="saving()" (ngModelChange)="selectScope($event)">
        <option value="event">Adresse commune à l'événement</option>
        @for (item of items; track item.id) {
          <option [value]="item.id">{{ item.name }}</option>
        }
      </select>
      @if (loading()) {
        <p role="status">Chargement de l'adresse…</p>
      } @else if (error()) {
        <p role="alert">{{ error() }}</p>
        <button type="button" (click)="load()">Réessayer</button>
      } @else {
        @if (scope() !== 'event') {
          <p>{{ source() === 'item' ? 'Adresse spécifique à ce cadeau.' : source() === 'event' ? 'Ce cadeau utilise l’adresse commune.' : 'Aucune adresse enregistrée pour ce cadeau.' }}</p>
        }
        <form #addressForm="ngForm" (ngSubmit)="save(addressForm)" (input)="saved.set(false)">
          <fieldset [disabled]="saving()">
          <label for="delivery-recipient">Destinataire</label>
          <input id="delivery-recipient" name="recipient" [(ngModel)]="address.recipient" required maxlength="120" />
          <label for="delivery-phone">Téléphone</label>
          <input id="delivery-phone" name="phone" type="tel" [(ngModel)]="address.phone" required maxlength="30" />
          <label for="delivery-address">Adresse et repères</label>
          <textarea id="delivery-address" name="address" [(ngModel)]="address.address" required maxlength="300"></textarea>
          <label for="delivery-city">Ville</label>
          <input id="delivery-city" name="city" [(ngModel)]="address.city" required maxlength="100" />
          <label for="delivery-instructions">Instructions complémentaires (facultatif)</label>
          <textarea id="delivery-instructions" name="instructions" [(ngModel)]="address.instructions" maxlength="500"></textarea>
          </fieldset>
          <div class="actions">
            <button type="submit" [disabled]="saving() || addressForm.invalid">
              {{ saving() ? 'Enregistrement…' : 'Enregistrer l’adresse' }}
            </button>
            @if (scope() !== 'event' && source() === 'item') {
              <button type="button" [disabled]="saving()" (click)="useEventAddress()">Utiliser l’adresse commune</button>
            }
          </div>
          @if (saveError()) { <p role="alert">{{ saveError() }}</p> }
          @if (saved()) { <p role="status">Adresse enregistrée.</p> }
        </form>
      }
    </section>
  `,
  styles: [`
    .delivery { background: white; border: 1px solid #e5e7eb; border-radius: 16px; padding: 22px; margin-bottom: 24px; }
    h2 { margin: 0 0 10px; font-size: 1.15rem; }
    p { color: #4b5563; line-height: 1.5; font-size: .9rem; }
    form { display: grid; gap: 8px; margin-top: 16px; }
    fieldset { display: grid; gap: 8px; border: 0; padding: 0; margin: 0; min-width: 0; }
    label { display: block; font-size: .85rem; font-weight: 700; margin-top: 8px; }
    input, textarea, select { box-sizing: border-box; width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; }
    textarea { min-height: 70px; resize: vertical; }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 8px; }
    button { padding: 10px 14px; border-radius: 8px; border: 1px solid #111; background: #111; color: white; font: inherit; cursor: pointer; }
    button:disabled { opacity: .5; cursor: not-allowed; }
    [role=alert] { color: #b91c1c; }
  `],
})
export class EventDeliveryAddressComponent implements OnInit {
  @Input({ required: true }) eventId!: number;
  @Input() items: UserEventWishlistItem[] = [];
  private readonly service = inject(DeliveryAddressService);
  readonly scope = signal('event');
  readonly source = signal<'event' | 'item' | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly saved = signal(false);
  readonly error = signal('');
  readonly saveError = signal('');
  address = emptyAddress();
  private loadSequence = 0;

  ngOnInit(): void { this.load(); }

  selectScope(value: string): void {
    this.scope.set(value);
    this.saved.set(false);
    this.saveError.set('');
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    const scope = this.scope();
    const sequence = ++this.loadSequence;
    const request = scope === 'event'
      ? this.service.getEvent(this.eventId).pipe(map(address => ({ address, source: address ? 'event' as const : null })))
      : this.service.getItem(this.eventId, Number(scope));
    request.subscribe({
      next: result => {
        if (sequence !== this.loadSequence) return;
        this.address = { ...emptyAddress(), ...result.address };
        this.source.set(result.source);
        this.loading.set(false);
      },
      error: () => {
        if (sequence !== this.loadSequence) return;
        this.error.set("Impossible de charger l'adresse.");
        this.loading.set(false);
      },
    });
  }

  save(form: NgForm): void {
    if (form.invalid || ![this.address.recipient, this.address.phone, this.address.address, this.address.city].every(value => value.trim())) {
      this.saveError.set('Renseignez tous les champs obligatoires.');
      return;
    }
    this.saving.set(true);
    this.saveError.set('');
    this.saved.set(false);
    const scope = this.scope();
    const request = scope === 'event' ? this.service.saveEvent(this.eventId, this.address)
      : this.service.saveItem(this.eventId, Number(scope), this.address);
    request.subscribe({
      next: () => { this.saving.set(false); this.saved.set(true); if (scope !== 'event') this.source.set('item'); },
      error: () => { this.saving.set(false); this.saveError.set("Impossible d'enregistrer l'adresse."); },
    });
  }

  useEventAddress(): void {
    this.saving.set(true);
    this.saveError.set('');
    this.service.clearItem(this.eventId, Number(this.scope())).subscribe({
      next: () => { this.saving.set(false); this.saved.set(true); this.load(); },
      error: () => { this.saving.set(false); this.saveError.set("Impossible de rétablir l'adresse commune."); },
    });
  }
}
