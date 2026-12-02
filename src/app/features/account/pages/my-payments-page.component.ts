import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { LucideAngularModule } from 'lucide-angular';
import { CountdownTimerComponent } from '../../../shared/components/countdown-timer/countdown-timer.component';
import { MyPaymentsService, MyPaymentItem } from '../services/my-payments.service';

@Component({
  selector: 'app-my-payments-page',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, CountdownTimerComponent, LucideAngularModule],
  template: `
    <div class="page-wrap">
      <div class="page-hero">
        <div class="page-hero-inner">
          <div>
            <div class="page-eyebrow">Mon espace</div>
            <h1>Mes paiements</h1>
            <p>Historique complet de vos transactions.</p>
          </div>
          @if (!loading() && !error()) {
            <div class="hero-stats">
              <div class="hero-stat">
                <strong>{{ total() }}</strong>
                <span>{{ activeFilter() === 'ALL' ? 'Transactions' : 'Transactions filtrées' }}</span>
              </div>
            </div>
          }
        </div>
      </div>

      <div class="page-body">
        <!-- Filtres -->
        <div class="filter-row">
          @for (f of filters; track f.value) {
            <button
              class="filter-btn"
              [class.active]="activeFilter() === f.value"
              [attr.aria-pressed]="activeFilter() === f.value"
              (click)="selectFilter(f.value)"
            >
              {{ f.label }}
            </button>
          }
        </div>

        @if (loading()) {
          <div class="loading-state">Chargement...</div>
        }

        @if (error() && !loading()) {
          <div class="empty-block" role="alert">
            <p>Impossible de charger les paiements.</p>
            <button type="button" class="filter-btn" (click)="loadPayments()">Réessayer</button>
          </div>
        }

        @if (!loading() && !error() && payments().length === 0) {
          <div class="empty-block">
            <div class="empty-icon"><lucide-icon name="credit-card" [size]="36" aria-hidden="true" /></div>
            <p>Aucun paiement{{ activeFilter() !== 'ALL' ? ' avec ce statut' : '' }}.</p>
          </div>
        }

        <!-- Table -->
        @if (!loading() && !error() && payments().length > 0) {
          <div class="table-card">
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Objet</th>
                    <th>Montant</th>
                    <th>Statut</th>
                    <th>Date</th>
                    <th><span class="sr-only">Action</span></th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of payments(); track p.id) {
                    <tr>
                      <td class="mono muted" data-label="Paiement">#{{ p.id }}</td>
                      <td class="event-cell" data-label="Objet">{{ p.jackpot ? 'Cagnotte : ' + p.jackpot.title : (p.contribution?.event?.title ?? '—') }}</td>
                      <td class="amount-cell" data-label="Montant">
                        {{ p.amount | number: '1.0-0' }}
                        <span class="currency">{{ p.currencyCode }}</span>
                      </td>
                      <td data-label="Statut">
                        <span class="status-badge" [ngClass]="getStatusClass(p.status)">{{
                          getStatusLabel(p.status)
                        }}</span>
                        @if ((p.status === 'INITIATED' || p.status === 'PENDING') && p.expiresAt) {
                          <app-countdown-timer
                            [expiresAt]="p.expiresAt!"
                            [showExpired]="true"
                          ></app-countdown-timer>
                        }
                      </td>
                      <td class="muted small" data-label="Date">{{ p.createdAt | date: 'dd/MM/yy HH:mm' }}</td>
                      <td data-label="Action">
                        <a [routerLink]="['/app/payments', p.id]" class="table-link" [attr.aria-label]="'Voir le détail du paiement ' + p.id">Détail</a>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
        @if (!loading() && !error() && totalPages() > 1) {
          <nav class="pagination" aria-label="Pagination des paiements">
            <button type="button" (click)="changePage(page() - 1)" [disabled]="page() <= 1">
              Précédent
            </button>
            <span>Page {{ page() }} sur {{ totalPages() }}</span>
            <button type="button" (click)="changePage(page() + 1)" [disabled]="page() >= totalPages()">
              Suivant
            </button>
          </nav>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .page-wrap {
        background: #f9fafb;
        min-height: calc(100vh - 64px);
      }
      .pagination {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        margin-top: 20px;
      }
      .pagination button {
        padding: 8px 14px;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        background: white;
        cursor: pointer;
      }
      .pagination button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .page-hero {
        background: #000;
        padding: 40px 0;
      }
      .page-hero-inner {
        max-width: 1280px;
        margin: 0 auto;
        padding: 0 24px;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 24px;
        flex-wrap: wrap;
      }
      .page-eyebrow {
        color: #ffd700;
        font-size: 0.75rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        margin-bottom: 8px;
      }
      h1 {
        font-size: 2rem;
        font-weight: 900;
        color: white;
        margin: 0 0 8px;
        letter-spacing: -0.02em;
      }
      .page-hero p {
        color: rgba(255, 255, 255, 0.5);
        margin: 0;
        font-size: 0.9rem;
      }
      .hero-stats {
        display: flex;
        align-items: center;
        gap: 24px;
      }
      .hero-stat {
        display: flex;
        flex-direction: column;
        gap: 4px;
        text-align: right;
      }
      .hero-stat strong {
        color: white;
        font-size: 1.3rem;
        font-weight: 900;
      }
      .hero-stat span {
        color: rgba(255, 255, 255, 0.4);
        font-size: 0.75rem;
      }
      .hero-stat-sep {
        width: 1px;
        height: 32px;
        background: rgba(255, 255, 255, 0.1);
      }

      .page-body {
        max-width: 1280px;
        margin: 0 auto;
        padding: 32px 24px;
        display: flex;
        flex-direction: column;
        gap: 24px;
      }
      .loading-state {
        color: #9ca3af;
        text-align: center;
        padding: 48px;
      }

      .filter-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .filter-btn {
        padding: 8px 16px;
        border: 1.5px solid #e5e7eb;
        border-radius: 999px;
        background: white;
        font: inherit;
        font-size: 0.82rem;
        font-weight: 600;
        color: #6b7280;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 6px;
        transition: 0.15s;
      }
      .filter-btn:hover {
        border-color: #111;
        color: #111;
      }
      .filter-btn.active {
        background: #111;
        border-color: #111;
        color: white;
      }
      .filter-count {
        background: rgba(255, 255, 255, 0.2);
        padding: 1px 6px;
        border-radius: 999px;
        font-size: 0.7rem;
      }
      .filter-btn:not(.active) .filter-count {
        background: #f3f4f6;
        color: #6b7280;
      }

      .empty-block {
        background: white;
        border: 1.5px solid #f3f4f6;
        border-radius: 20px;
        padding: 48px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
      }
      .empty-icon {
        font-size: 2.5rem;
      }
      .empty-block p {
        color: #9ca3af;
        margin: 0;
      }

      .table-card {
        background: white;
        border: 1.5px solid #f3f4f6;
        border-radius: 20px;
        overflow: hidden;
      }
      .table-wrap {
        overflow-x: auto;
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      thead {
        background: #f9fafb;
      }
      th {
        padding: 12px 16px;
        text-align: left;
        font-size: 0.72rem;
        font-weight: 700;
        color: #9ca3af;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        white-space: nowrap;
      }
      td {
        padding: 14px 16px;
        border-top: 1px solid #f3f4f6;
        font-size: 0.88rem;
      }
      tr:hover td {
        background: #fafafa;
      }
      .mono {
        font-family: monospace;
      }
      .muted {
        color: #9ca3af;
      }
      .small {
        font-size: 0.8rem;
      }
      .event-cell {
        font-weight: 600;
        color: #111;
        max-width: 200px;
      }
      .amount-cell {
        font-weight: 800;
        color: #111;
        font-size: 0.95rem;
        white-space: nowrap;
      }
      .currency {
        font-size: 0.72rem;
        font-weight: 600;
        color: #9ca3af;
      }
      .status-badge {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 700;
        white-space: nowrap;
      }
      .s-succeeded {
        background: #dcfce7;
        color: #166534;
      }
      .s-initiated,
      .s-pending {
        background: #fef3c7;
        color: #92400e;
      }
      .s-failed {
        background: #fee2e2;
        color: #991b1b;
      }
      .s-refunded {
        background: #ede9fe;
        color: #6d28d9;
      }
      .s-default {
        background: #f3f4f6;
        color: #6b7280;
      }
      .table-link {
        color: #6b7280;
        font-size: 0.8rem;
        font-weight: 700;
        text-decoration: none;
        padding: 5px 10px;
        border: 1px solid #e5e7eb;
        border-radius: 7px;
      }
      .table-link:hover {
        background: #f9fafb;
        color: #111;
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      @media (max-width: 640px) {
        .table-card { background: transparent; border: 0; overflow: visible; }
        .table-wrap { overflow: visible; }
        table, tbody, tr, td { display: block; }
        thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); }
        tr { background: white; border: 1px solid #e5e7eb; border-radius: 16px; margin-bottom: 12px; padding: 8px 16px; }
        td { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 0; }
        td:first-child { border-top: 0; }
        td::before { content: attr(data-label); color: #6b7280; font-size: 0.8rem; font-weight: 600; }
        .event-cell { max-width: none; }
      }
    `,
  ],
})
export class MyPaymentsPageComponent implements OnInit, OnDestroy {
  private readonly service = inject(MyPaymentsService);
  private request?: Subscription;

  readonly payments = signal<MyPaymentItem[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly page = signal(1);
  readonly total = signal(0);
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.total() / 10)));
  readonly activeFilter = signal<string>('ALL');

  readonly filters = [
    { label: 'Tous', value: 'ALL' },
    { label: 'Réussis', value: 'SUCCEEDED' },
    { label: 'En cours', value: 'IN_PROGRESS' },
    { label: 'Échoués', value: 'FAILED' },
    { label: 'Remboursés', value: 'REFUNDED' },
  ];

  ngOnInit(): void {
    this.loadPayments();
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }

  selectFilter(filter: string): void {
    if (this.activeFilter() === filter) return;
    this.activeFilter.set(filter);
    this.page.set(1);
    this.loadPayments();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.page()) return;
    this.page.set(page);
    this.loadPayments();
  }

  loadPayments(): void {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set(false);
    this.request = this.service.getMine(this.page(), this.activeFilter()).subscribe({
      next: (r) => {
        this.payments.set(r.items);
        this.total.set(r.total);
        if (this.page() > this.totalPages()) {
          this.page.set(this.totalPages());
          this.loadPayments();
          return;
        }
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  getStatusLabel(s: string): string {
    const m: Record<string, string> = {
      SUCCEEDED: 'Réussi',
      INITIATED: 'Initié',
      PENDING: 'En attente',
      FAILED: 'Échoué',
      REFUNDED: 'Remboursé',
      CANCELLED: 'Annulé',
    };
    return m[s] ?? s;
  }

  getStatusClass(s: string): string {
    const m: Record<string, string> = {
      SUCCEEDED: 's-succeeded',
      INITIATED: 's-initiated',
      PENDING: 's-pending',
      FAILED: 's-failed',
      REFUNDED: 's-refunded',
    };
    return m[s] ?? 's-default';
  }
}
