import { Component, HostListener, inject, computed, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { NotificationCenterService } from '../../features/notifications/services/notification-center.service';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, LucideAngularModule],
  template: `
    <div class="admin-shell">
      <header class="mobile-header">
        <span>ZWish Admin</span>
        <button type="button" class="menu-toggle" aria-controls="admin-sidebar"
          [attr.aria-expanded]="menuOpen()" (click)="menuOpen.set(!menuOpen())">
          {{ menuOpen() ? 'Fermer le menu' : 'Menu administration' }}
        </button>
      </header>
      @if (menuOpen()) {
        <button type="button" class="mobile-overlay" aria-label="Fermer le menu" (click)="menuOpen.set(false)"></button>
      }
      <aside id="admin-sidebar" class="sidebar" [class.mobile-open]="menuOpen()">
        <div class="brand">
          <span class="brand-mark">Z</span>
          <span>ZWish Admin</span>
        </div>

        <nav class="nav">

          <!-- Dashboard -->
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            <lucide-icon name="home" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Tableau de bord
          </a>

          <details class="nav-group" routerLinkActive #activity="routerLinkActive" [open]="activity.isActive">
          <summary class="nav-group-label">Utilisateurs & activité</summary>
          <a routerLink="/admin/users" routerLinkActive="active">
            <lucide-icon name="user" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Utilisateurs
          </a>
          <a routerLink="/admin/events" routerLinkActive="active">
            <lucide-icon name="calendar" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Événements
          </a>
          <a routerLink="/admin/jackpot" routerLinkActive="active">
            <lucide-icon name="package" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Cagnottes
          </a>
          </details>

          <details class="nav-group" routerLinkActive #finance="routerLinkActive" [open]="finance.isActive">
          <summary class="nav-group-label">Finances</summary>
          <a routerLink="/admin/payments" routerLinkActive="active">
            <lucide-icon name="credit-card" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Paiements
          </a>
          <a routerLink="/admin/reconciliation" routerLinkActive="active">
            <lucide-icon name="file-text" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Réconciliation
          </a>
          </details>

          <details class="nav-group" routerLinkActive #catalog="routerLinkActive" [open]="catalog.isActive">
          <summary class="nav-group-label">Catalogue & produits</summary>
          <a routerLink="/admin/catalog" routerLinkActive="active">
            <lucide-icon name="package" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Catalogue
          </a>
          @if (isSuperAdmin()) {
            <a routerLink="/admin/catalog-sales" routerLinkActive="active">
              <lucide-icon name="bar-chart-2" [size]="18" color="currentColor" [strokeWidth]="1.8" />
              Point des ventes
            </a>
          }
          <a routerLink="/admin/product-requests" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            <lucide-icon name="file-text" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Demandes produit
          </a>
          @if (isSuperAdmin()) {
            <a routerLink="/admin/product-requests/assignment" routerLinkActive="active" class="nav-sub">
              <lucide-icon name="user" [size]="16" color="currentColor" [strokeWidth]="1.8" />
              Affectations
            </a>
          }
          <a routerLink="/admin/promotions" routerLinkActive="active">
            <lucide-icon name="tag" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Promotions
          </a>
          </details>

          <details class="nav-group" routerLinkActive #delivery="routerLinkActive" [open]="delivery.isActive">
          <summary class="nav-group-label">Commandes & livraisons</summary>
          <a routerLink="/admin/wishlist-tracker" routerLinkActive="active">
            <lucide-icon name="clock" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Suivi wishlist
          </a>
          <a routerLink="/admin/purchase-orders" routerLinkActive="active">
            <lucide-icon name="file-text" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Bons de commande
          </a>
          <a routerLink="/admin/delivery-options" routerLinkActive="active">
            <lucide-icon name="truck" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Options livraison
          </a>
          <a routerLink="/admin/delivery-pending" routerLinkActive="active">
            <lucide-icon name="clock" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Livraisons en attente
          </a>
          <a routerLink="/admin/delivery-date-pending" routerLinkActive="active">
            <lucide-icon name="alert-triangle" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Dates à définir
          </a>
          </details>

          <details class="nav-group" routerLinkActive #system="routerLinkActive" [open]="system.isActive">
          <summary class="nav-group-label">
            Système
            @if (unreadCount() > 0) {
              <span class="summary-badge">{{ unreadCount() > 99 ? '99+' : unreadCount() }}</span>
            }
          </summary>
          <a routerLink="/admin/audit" routerLinkActive="active">
            <lucide-icon name="file-text" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Audit Logs
          </a>
          <a routerLink="/admin/notifications" routerLinkActive="active" class="nav-notif-link">
            <lucide-icon name="bell" [size]="18" color="currentColor" [strokeWidth]="1.8" />
            Notifications
            @if (unreadCount() > 0) {
              <span class="notif-badge">{{ unreadCount() > 99 ? '99+' : unreadCount() }}</span>
            }
          </a>
          </details>

        </nav>

        <div class="sidebar-footer">
          @if (currentUser(); as user) {
            <div class="current-user">
              <div class="user-avatar">{{ getInitials(user.name) }}</div>
              <div class="user-meta">
                <span class="user-name">{{ user.name }}</span>
                <span class="user-role">{{ user.platformRole }}</span>
              </div>
            </div>
          }
          <a routerLink="/app/profile" class="user-space-btn">
            <lucide-icon name="user" [size]="16" color="currentColor" [strokeWidth]="1.8" />
            Mon profil
          </a>
          <a routerLink="/app" class="user-space-btn">
            <lucide-icon name="arrow-left" [size]="16" color="currentColor" [strokeWidth]="1.8" />
            Mon espace
          </a>
          <button class="logout-btn" (click)="logout()">
            <lucide-icon name="log-out" [size]="16" color="currentColor" [strokeWidth]="1.8" />
            Déconnexion
          </button>
        </div>
      </aside>

      <main class="content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [
    `
      .admin-shell {
        min-height: 100vh;
        display: grid;
        grid-template-columns: 256px 1fr;
        background: #f5f7fb;
      }
      .sidebar {
        background: #0f172a;
        color: white;
        display: flex;
        flex-direction: column;
        position: sticky;
        top: 0;
        height: 100vh;
        overflow-y: auto;
      }
      .mobile-header, .mobile-overlay {
        display: none;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 24px 20px;
        font-size: 1.1rem;
        font-weight: 800;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      }
      .brand-mark {
        width: 32px;
        height: 32px;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;
        font-weight: 900;
        flex-shrink: 0;
      }
      .nav {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 16px 12px;
        flex: 1;
      }

      .nav a {
        display: flex;
        align-items: center;
        gap: 10px;
        color: #94a3b8;
        text-decoration: none;
        padding: 10px 12px;
        border-radius: 10px;
        font-weight: 500;
        font-size: 0.92rem;
        transition: 0.15s;
        position: relative;
      }
      .nav a:hover {
        background: rgba(255, 255, 255, 0.06);
        color: white;
      }
      .nav a.active {
        background: rgba(99, 102, 241, 0.15);
        color: white;
      }
      .nav a.active svg {
        color: #818cf8;
      }

      /* Group label */
      .nav-group-label {
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #cbd5e1;
        padding: 14px 12px;
        user-select: none;
        cursor: pointer;
      }
      .nav-group-label:hover { color: white; }
      .summary-badge { margin-left: 8px; padding: 2px 6px; border-radius: 999px; background: #ef4444; color: white; }
      .nav-group-label:focus-visible, .menu-toggle:focus-visible { outline: 2px solid #a5b4fc; outline-offset: 2px; }

      /* Sub-nav link (indented child) */
      .nav-sub {
        padding-left: 36px !important;
        font-size: 0.85rem !important;
        color: #64748b !important;
      }
      .nav-sub.active {
        background: rgba(99, 102, 241, 0.1) !important;
        color: #a5b4fc !important;
      }

      /* Lien notifications avec badge */
      .nav-notif-link {
        justify-content: flex-start;
      }
      .notif-badge {
        margin-left: auto;
        background: #ef4444;
        color: white;
        min-width: 20px;
        height: 20px;
        border-radius: 999px;
        font-size: 0.68rem;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 5px;
        animation: notif-pulse 2s infinite;
      }
      @keyframes notif-pulse {
        0%,
        100% {
          box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
        }
        50% {
          box-shadow: 0 0 0 4px rgba(239, 68, 68, 0);
        }
      }

      .sidebar-footer {
        padding: 16px 12px;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .current-user {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        background: rgba(255, 255, 255, 0.04);
        border-radius: 10px;
      }
      .user-avatar {
        width: 34px;
        height: 34px;
        border-radius: 9px;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        font-size: 0.82rem;
        flex-shrink: 0;
      }
      .user-meta {
        display: flex;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
      }
      .user-name {
        font-size: 0.85rem;
        font-weight: 700;
        color: white;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .user-role {
        font-size: 0.7rem;
        color: #64748b;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .user-space-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        padding: 9px 12px;
        border-radius: 9px;
        background: rgba(255, 255, 255, 0.06);
        color: #94a3b8;
        font-size: 0.85rem;
        font-weight: 600;
        text-decoration: none;
        transition: 0.15s;
      }
      .user-space-btn:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
      }
      .logout-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        padding: 9px 12px;
        border: 0;
        border-radius: 9px;
        background: rgba(239, 68, 68, 0.1);
        color: #f87171;
        font: inherit;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        transition: 0.15s;
      }
      .logout-btn:hover {
        background: rgba(239, 68, 68, 0.2);
      }

      .content {
        overflow: auto;
        min-height: 100vh;
        min-width: 0;
      }
      @media (max-width: 800px) {
        .admin-shell { display: block; padding-top: 60px; }
        .mobile-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: fixed;
          inset: 0 0 auto;
          height: 60px;
          padding: 0 16px;
          background: #0f172a;
          color: white;
          font-weight: 800;
          z-index: 301;
        }
        .menu-toggle { background: #334155; border: 0; border-radius: 8px; padding: 10px 12px; color: white; font: inherit; cursor: pointer; }
        .sidebar {
          position: fixed;
          top: 60px;
          left: 0;
          height: calc(100dvh - 60px);
          width: min(300px, 85vw);
          z-index: 300;
          visibility: hidden;
          transform: translateX(-100%);
          transition: transform 0.2s, visibility 0.2s;
        }
        .sidebar.mobile-open { visibility: visible; transform: translateX(0); }
        .mobile-overlay { display: block; position: fixed; inset: 60px 0 0; background: rgba(15, 23, 42, 0.55); border: 0; z-index: 299; }
        .content { min-height: calc(100vh - 60px); }
      }
    `,
  ],
})
export class AdminLayoutComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notificationCenter = inject(NotificationCenterService);

  readonly currentUser = toSignal(this.authService.currentUser$, {
    initialValue: this.authService.getCurrentUserSnapshot(),
  });

  readonly isSuperAdmin = computed(() => this.currentUser()?.platformRole === 'SUPER_ADMIN');

  readonly unreadCount = this.notificationCenter.unreadCount;
  readonly menuOpen = signal(false);

  constructor() {
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      takeUntilDestroyed(),
    ).subscribe(() => this.menuOpen.set(false));
  }

  @HostListener('document:keydown.escape')
  closeMenu(): void {
    this.menuOpen.set(false);
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/');
  }
}
