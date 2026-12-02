import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { LucideAngularModule } from 'lucide-angular';

import { EventWishlistSectionComponent } from './components/event-wishlist-section.component';
import { WishlistItemDetailModalComponent } from './components/wishlist-item-detail-modal.component';
import { EventParticipantsModalComponent } from './components/event-participants-modal.component';
import { EventDeleteModalComponent } from './components/event-delete-modal.component';
import { EventContributionModalComponent } from './components/event-contribution-modal.component';
import { EventActionsPanelComponent } from './components/event-actions-panel.component';
import { EventDeliveryAddressComponent } from './components/event-delivery-address.component';
import { EventUserDetailFacade } from './event-user-detail.facade';
import { formatAmount } from './components/event-ui.utils';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-event-user-detail-page',
  standalone: true,
  providers: [EventUserDetailFacade],
  imports: [
    CommonModule,
    RouterLink,
    LucideAngularModule,
    EventWishlistSectionComponent,
    WishlistItemDetailModalComponent,
    EventParticipantsModalComponent,
    EventDeleteModalComponent,
    EventContributionModalComponent,
    EventActionsPanelComponent,
    EventDeliveryAddressComponent,
  ],
  template: `
    <div class="detail-page">
      <!-- LOADING -->
      @if (vm().loading) {
        <div class="loading-screen">
          <div class="loading-inner">
            <div class="loading-spinner"></div>
            <p>Chargement de l'événement...</p>
          </div>
        </div>
      }

      <!-- ERREUR -->
      @if (vm().error && !vm().loading) {
        <div class="error-screen">
          <div class="error-inner">
            <div class="error-icon">⚠️</div>
            <h2>Impossible de charger cet événement</h2>
            <p>{{ vm().error }}</p>
            <a routerLink="/app/events" class="btn-back">← Retour à mes événements</a>
          </div>
        </div>
      }

      <!-- CONTENU -->
      @if (vm().data && !vm().loading) {
        <!-- HERO -->
        <div class="event-hero">
          <div class="event-hero-inner">
            <div class="hero-top-bar">
              <a routerLink="/app/events" class="back-link">
                <lucide-icon name="chevron-left" [size]="16" color="currentColor" [strokeWidth]="1.8" />
                Mes événements
              </a>
              @if (isManager()) {
                <div class="hero-top-actions">
                  @if (vm().data!.event.isArchived) {
                    <span class="archived-pill"> 📦 Archivé </span>
                  }
                  <button class="btn-action-ghost" (click)="facade.openCatalog()">
                    <lucide-icon name="shopping-cart" [size]="15" color="currentColor" [strokeWidth]="1.8" />
                    Catalogue
                  </button>
                  <button class="btn-action-ghost" (click)="facade.openParticipantsModal()">
                    <lucide-icon name="users" [size]="15" color="currentColor" [strokeWidth]="1.8" />
                    Participants
                  </button>
                </div>
              }
            </div>
            <div class="hero-content">
              <div class="hero-main">
                <div class="hero-badges">
                  <span class="role-badge" [ngClass]="getRoleBadgeClass(vm().data!.accessRole)">
                    {{ formatRoleLabel(vm().data!.accessRole) }}
                  </span>
                  <span class="event-date-badge">
                    <lucide-icon name="calendar" [size]="13" color="currentColor" [strokeWidth]="1.8" />
                    {{ formatDate(vm().data!.event.eventDate) }}
                  </span>
                </div>
                <h1>{{ vm().data!.event.title }}</h1>
                @if (vm().data!.event.description) {
                  <p class="hero-desc">{{ vm().data!.event.description }}</p>
                }
                @if (!vm().data!.event.description) {
                  <p class="hero-desc muted">Aucune description renseignée.</p>
                }
                @if (!isManager() && vm().data!.event.organizer) {
                  <div class="organizer-tag">
                    <div class="org-avatar">
                      {{ getInitials(vm().data!.event.organizer!.name) }}
                    </div>
                    <div>
                      <div class="org-label">Organisé par</div>
                      <div class="org-name">{{ vm().data!.event.organizer!.name }}</div>
                    </div>
                  </div>
                }
              </div>
            </div>
            <!-- Stats horizontales -->
            <div class="hero-stats-row">
              <div class="stat-block">
                <div class="stat-label">Collecté</div>
                <div class="stat-value accent">{{ fmt(vm().data!.summary.totalFundedAmount) }}</div>
                <div class="stat-sub">sur {{ fmt(vm().data!.summary.totalTargetAmount) }}</div>
              </div>
              <div class="stat-divider"></div>
              <div class="stat-block">
                <div class="stat-label">Reste à financer</div>
                <div class="stat-value">{{ fmt(vm().data!.summary.totalRemainingAmount) }}</div>
                <div class="stat-sub">à collecter</div>
              </div>
              <div class="stat-divider"></div>
              <div class="stat-block">
                <div class="stat-label">Items</div>
                <div class="stat-value">{{ vm().data!.summary.totalItems }}</div>
                <div class="stat-sub">dans la wishlist</div>
              </div>
              <div class="stat-divider"></div>
              <div class="stat-block">
                <div class="stat-label">Participants</div>
                <div class="stat-value">{{ vm().data!.summary.participantsCount }}</div>
                <div class="stat-sub">invités</div>
              </div>
            </div>
            <!-- Progress -->
            @if (vm().data!.summary.totalTargetAmount > 0) {
              <div class="global-progress">
                <div class="progress-header">
                  <span>Progression globale</span>
                  <span class="progress-pct">{{ globalPercent() }}%</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" [style.width]="globalPercent() + '%'"></div>
                </div>
              </div>
            }
            <!-- Invitation -->
            @if (isManager() && !vm().data!.event.isArchived) {
              <div class="invite-section">
                <div class="invite-left">
                  <lucide-icon name="link" [size]="16" color="currentColor" [strokeWidth]="1.8" />
                  <span>Lien d'invitation</span>
                </div>
                <div class="invite-right">
                  @if (vm().inviteLink) {
                    <div class="invite-link-box">
                      <input class="invite-input" [value]="vm().inviteLink" readonly />
                      <button class="btn-copy" (click)="facade.copyInviteLink()">
                        {{ vm().copySuccess ? '✓ Copié !' : 'Copier' }}
                      </button>
                    </div>
                  }
                  <button class="btn-generate" (click)="facade.generateInviteLink()">
                    {{ vm().inviteLink ? 'Regénérer' : 'Générer le lien' }}
                  </button>
                </div>
              </div>
              @if (vm().inviteError) {
                <p class="invite-error" role="alert">{{ vm().inviteError }}</p>
              }
            }
          </div>
        </div>
        <!-- BODY -->
        <div class="event-body">
          <div class="event-body-inner">
            <!-- Feedback paiement -->
            @if (vm().paymentFeedbackVisible && vm().paymentFeedbackStatus === 'SUCCESS') {
              <div class="payment-feedback success">
                <lucide-icon name="check-circle-2" [size]="18" color="currentColor" [strokeWidth]="1.8" />
                {{ vm().paymentFeedbackMessage }}
              </div>
            }
            @if (vm().paymentFeedbackVisible && vm().paymentFeedbackStatus === 'PENDING') {
              <div class="payment-feedback pending">
                <lucide-icon name="info" [size]="18" color="currentColor" [strokeWidth]="1.8" />
                {{ vm().paymentFeedbackMessage }}
              </div>
            }
            @if (vm().paymentFeedbackVisible && vm().paymentFeedbackStatus === 'FAILED') {
              <div class="payment-feedback failed">
                <lucide-icon name="x-circle" [size]="18" color="currentColor" [strokeWidth]="1.8" />
                {{ vm().paymentFeedbackMessage }}
              </div>
            }
            <!-- Wishlist -->
            <app-event-wishlist-section
              [data]="vm().data"
              [filteredWishlist]="filteredWishlist()"
              [wishlistSearch]="vm().wishlistSearch"
              [selectedFilter]="vm().selectedFilter"
              [selectedSort]="vm().selectedSort"
              [contributionError]="vm().contributionError"
              [reservationError]="vm().reservationError"
              [contributionLoading]="vm().contributionLoading"
              [reservationLoading]="vm().reservationLoading"
              [isManager]="isManager()"
              (wishlistSearchChange)="facade.setWishlistSearch($event)"
              (selectedFilterChange)="facade.setSelectedFilter($event)"
              (selectedSortChange)="facade.setSelectedSort($event)"
              (openItemDetail)="facade.openItemDetail($event)"
              (handleContribution)="facade.handleContributionAction($event)"
              (reserveItem)="facade.reserveItem($event)"
              (openCatalog)="facade.openCatalog()"
            />
            @if (isManager()) {
              <app-event-delivery-address [eventId]="vm().data!.event.id" [items]="vm().data!.wishlist" />
            }
            <!-- ═══════════════════════════════ -->
            <!-- BOUTON DEMANDE PRODUIT          -->
            <!-- ═══════════════════════════════ -->
            <app-event-actions-panel
              [showRequestBanner]="isManager() && !vm().data!.event.isArchived && !!vm().data!.event.wishlistId"
              [isManager]="isManager()"
              [isArchived]="vm().data!.event.isArchived"
              [isOrganizer]="vm().data!.accessRole === 'ORGANIZER'"
              [canDeleteEvent]="canDeleteEvent()"
              [deleteBlockedReason]="deleteBlockedReason()"
              [archiveLoading]="archiveLoading()"
              [deleteLoading]="vm().deleteLoading"
              (requestProduct)="facade.openProductRequestsPage()"
              (archive)="archiveEvent()"
              (unarchive)="unarchiveEvent()"
              (delete)="facade.openDeleteModal()"
            />
          </div>
        </div>
      }

      <!-- MODALS -->
      <app-wishlist-item-detail-modal
        [show]="vm().showItemDetailModal"
        [selectedItem]="vm().selectedItem"
        [isManager]="isManager()"
        [deleteItemLoading]="vm().deleteItemLoading"
        [canDeleteSelectedItem]="canDeleteSelectedItem()"
        [deleteSelectedItemBlockedReason]="deleteSelectedItemBlockedReason()"
        [contributionLoading]="vm().contributionLoading"
        [reservationLoading]="vm().reservationLoading"
        (close)="facade.closeItemDetailModal()"
        (contribute)="facade.handleContributionAction($event)"
        (reserve)="facade.reserveItem($event)"
        (delete)="facade.openDeleteItemModal()"
      />

      <app-event-participants-modal
        [show]="vm().showParticipantsModal"
        [participants]="vm().participants"
        [participantsLoading]="vm().participantsLoading"
        [participantsError]="vm().participantsError"
        [accessRole]="vm().data?.accessRole ?? null"
        (close)="facade.closeParticipantsModal()"
        (changeRole)="facade.changeParticipantRole($event.participantId, $event.role)"
      />

      <app-event-delete-modal
        [show]="vm().showDeleteModal"
        [deleteLoading]="vm().deleteLoading"
        [title]="vm().data?.event?.title ?? ''"
        [mode]="'event'"
        (close)="facade.closeDeleteModal()"
        (confirm)="facade.deleteEvent()"
      />

      <app-event-delete-modal
        [show]="vm().showDeleteItemModal"
        [deleteLoading]="vm().deleteItemLoading"
        [title]="vm().selectedItem?.name ?? ''"
        [mode]="'item'"
        (close)="facade.closeDeleteItemModal()"
        (confirm)="facade.confirmDeleteSelectedItem()"
      />

      <app-event-contribution-modal
        [show]="vm().showContributionModal"
        [item]="vm().contributionModalItem"
        [contributionAmount]="vm().contributionAmount"
        [contributionMessage]="vm().contributionMessage"
        [contributionAnonymous]="vm().contributionAnonymous"
        [paymentMethod]="vm().selectedPaymentMethod"
        [contributionLoading]="vm().contributionLoading"
        [contributionError]="vm().contributionError"
        (close)="facade.closeContributionModal()"
        (contributionAmountChange)="facade.setContributionAmount($event)"
        (contributionMessageChange)="facade.setContributionMessage($event)"
        (contributionAnonymousChange)="facade.setContributionAnonymous($event)"
        (paymentMethodChange)="facade.setContributionPaymentMethod($event)"
        (submit)="facade.submitContribution($event)"
      />
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .detail-page {
        background: #f9fafb;
        min-height: calc(100vh - 64px);
      }
      .invite-error {
        color: #fecaca;
        margin: 8px 0 0;
      }

      /* LOADING */
      .loading-screen {
        min-height: calc(100vh - 64px);
        display: flex;
        align-items: center;
        justify-content: center;
        background: #000;
      }
      .loading-inner {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
      }
      .loading-spinner {
        width: 40px;
        height: 40px;
        border: 3px solid rgba(255, 255, 255, 0.1);
        border-top-color: #ffd700;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
      .loading-inner p {
        color: rgba(255, 255, 255, 0.5);
        font-size: 0.9rem;
      }

      /* ERROR */
      .error-screen {
        min-height: calc(100vh - 64px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
      }
      .error-inner {
        text-align: center;
        max-width: 400px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
      }
      .error-icon {
        font-size: 3rem;
      }
      .error-inner h2 {
        font-size: 1.3rem;
        font-weight: 800;
        color: #111;
        margin: 0;
      }
      .error-inner p {
        color: #6b7280;
        margin: 0;
      }
      .btn-back {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 10px 20px;
        background: #111;
        color: white;
        border-radius: 10px;
        text-decoration: none;
        font-weight: 700;
        font-size: 0.88rem;
      }

      /* HERO */
      .event-hero {
        background: #000;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      }
      .event-hero-inner {
        max-width: 1280px;
        margin: 0 auto;
        padding: 28px 24px;
        display: flex;
        flex-direction: column;
        gap: 24px;
      }

      .hero-top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
      }
      .back-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: rgba(255, 255, 255, 0.5);
        text-decoration: none;
        font-size: 0.85rem;
        font-weight: 600;
        transition: color 0.2s;
      }
      .back-link:hover {
        color: white;
      }
      .hero-top-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
      }
      .archived-pill {
        background: rgba(255, 215, 0, 0.15);
        color: #ffd700;
        border: 1px solid rgba(255, 215, 0, 0.3);
        padding: 4px 12px;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 700;
      }
      .btn-action-ghost {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 14px;
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 9px;
        background: transparent;
        color: rgba(255, 255, 255, 0.7);
        font: inherit;
        font-size: 0.82rem;
        font-weight: 600;
        cursor: pointer;
        transition: 0.2s;
      }
      .btn-action-ghost:hover {
        border-color: rgba(255, 255, 255, 0.4);
        color: white;
      }

      .hero-content {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .hero-main {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .hero-badges {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .role-badge {
        padding: 4px 12px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.06em;
      }
      .role-organizer {
        background: rgba(255, 215, 0, 0.2);
        color: #ffd700;
        border: 1px solid rgba(255, 215, 0, 0.3);
      }
      .role-co-organizer {
        background: rgba(168, 85, 247, 0.2);
        color: #c084fc;
        border: 1px solid rgba(168, 85, 247, 0.3);
      }
      .role-guest {
        background: rgba(99, 102, 241, 0.2);
        color: #818cf8;
        border: 1px solid rgba(99, 102, 241, 0.3);
      }
      .event-date-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 12px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.06);
        color: rgba(255, 255, 255, 0.6);
        font-size: 0.78rem;
        font-weight: 600;
        border: 1px solid rgba(255, 255, 255, 0.1);
      }
      .hero-main h1 {
        font-size: clamp(1.6rem, 3vw, 2.4rem);
        font-weight: 900;
        color: white;
        margin: 0;
        letter-spacing: -0.02em;
        line-height: 1.1;
      }
      .hero-desc {
        color: rgba(255, 255, 255, 0.5);
        font-size: 0.9rem;
        line-height: 1.6;
        margin: 0;
        max-width: 640px;
      }
      .hero-desc.muted {
        color: rgba(255, 255, 255, 0.25);
        font-style: italic;
      }
      .organizer-tag {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 8px 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        align-self: flex-start;
      }
      .org-avatar {
        width: 28px;
        height: 28px;
        border-radius: 8px;
        background: #ffd700;
        color: #000;
        font-weight: 900;
        font-size: 0.72rem;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .org-label {
        font-size: 0.7rem;
        color: rgba(255, 255, 255, 0.4);
      }
      .org-name {
        font-size: 0.85rem;
        font-weight: 700;
        color: white;
      }

      /* Stats */
      .hero-stats-row {
        display: flex;
        align-items: stretch;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 16px;
        overflow: hidden;
      }
      .stat-block {
        flex: 1;
        padding: 18px 20px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .stat-divider {
        width: 1px;
        background: rgba(255, 255, 255, 0.08);
        flex-shrink: 0;
        margin: 12px 0;
      }
      .stat-label {
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: rgba(255, 255, 255, 0.4);
        font-weight: 700;
      }
      .stat-value {
        font-size: 1.3rem;
        font-weight: 900;
        color: white;
      }
      .stat-value.accent {
        color: #ffd700;
      }
      .stat-sub {
        font-size: 0.72rem;
        color: rgba(255, 255, 255, 0.3);
      }

      /* Progress */
      .global-progress {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .progress-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.78rem;
        color: rgba(255, 255, 255, 0.4);
      }
      .progress-pct {
        color: #ffd700;
        font-weight: 800;
      }
      .progress-track {
        height: 4px;
        background: rgba(255, 255, 255, 0.08);
        border-radius: 999px;
        overflow: hidden;
      }
      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #ffd700, #ffa500);
        border-radius: 999px;
        transition: width 0.6s ease;
        max-width: 100%;
      }

      /* Invite */
      .invite-section {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 14px 18px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 14px;
        flex-wrap: wrap;
      }
      .invite-left {
        display: flex;
        align-items: center;
        gap: 8px;
        color: rgba(255, 255, 255, 0.6);
        font-size: 0.85rem;
        font-weight: 600;
      }
      .invite-right {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      .invite-link-box {
        display: flex;
        align-items: center;
        gap: 8px;
        background: rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        padding: 6px 6px 6px 12px;
      }
      .invite-input {
        background: transparent;
        border: 0;
        color: rgba(255, 255, 255, 0.7);
        font: inherit;
        font-size: 0.8rem;
        outline: 0;
        min-width: 0;
        width: 240px;
        font-family: monospace;
      }
      .btn-copy {
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 6px 12px;
        background: rgba(255, 255, 255, 0.08);
        border: 0;
        border-radius: 7px;
        color: white;
        font: inherit;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        transition: 0.2s;
        white-space: nowrap;
      }
      .btn-copy:hover {
        background: rgba(255, 255, 255, 0.15);
      }
      .btn-generate {
        padding: 8px 16px;
        border: 1px solid rgba(255, 215, 0, 0.3);
        border-radius: 10px;
        background: rgba(255, 215, 0, 0.1);
        color: #ffd700;
        font: inherit;
        font-size: 0.82rem;
        font-weight: 700;
        cursor: pointer;
        transition: 0.2s;
        white-space: nowrap;
      }
      .btn-generate:hover {
        background: rgba(255, 215, 0, 0.2);
      }

      /* BODY */
      .event-body {
        padding: 32px 0;
      }
      .event-body-inner {
        max-width: 1280px;
        margin: 0 auto;
        padding: 0 24px;
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      /* Feedback */
      .payment-feedback {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 18px;
        border-radius: 14px;
        font-size: 0.88rem;
        font-weight: 600;
      }
      .payment-feedback.success {
        background: #f0fdf4;
        color: #166534;
        border: 1px solid #bbf7d0;
      }
      .payment-feedback.pending {
        background: #fffbeb;
        color: #92400e;
        border: 1px solid #fde68a;
      }
      .payment-feedback.failed {
        background: #fef2f2;
        color: #991b1b;
        border: 1px solid #fecaca;
      }

      /* ═══════════════════════════ */
      /* DEMANDE PRODUIT BANNER     */
      /* ═══════════════════════════ */
      .request-product-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        padding: 20px 24px;
        background: white;
        border: 1.5px solid #e0e7ff;
        border-radius: 16px;
        flex-wrap: wrap;
      }
      .rpb-left {
        display: flex;
        align-items: center;
        gap: 14px;
        flex: 1;
      }
      .rpb-icon {
        font-size: 1.8rem;
        flex-shrink: 0;
      }
      .rpb-title {
        font-size: 0.92rem;
        font-weight: 800;
        color: #111;
      }
      .rpb-desc {
        font-size: 0.8rem;
        color: #6b7280;
        margin-top: 3px;
      }
      .btn-request-product {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 11px 20px;
        border: 0;
        border-radius: 12px;
        background: #6d28d9;
        color: white;
        font: inherit;
        font-size: 0.88rem;
        font-weight: 700;
        cursor: pointer;
        transition: 0.2s;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .btn-request-product:hover {
        background: #5b21b6;
      }

      /* ═══════════════════════════ */
      /* GESTION (archivage + zone) */
      /* ═══════════════════════════ */
      .mgmt-section {
        background: white;
        border: 1.5px solid #f3f4f6;
        border-radius: 20px;
        overflow: hidden;
      }
      .mgmt-section-title {
        padding: 16px 24px 0;
        font-size: 0.72rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #9ca3af;
      }

      /* RESPONSIVE */
      @media (max-width: 900px) {
        .hero-stats-row {
          flex-wrap: wrap;
        }
        .stat-block {
          flex: 1;
          min-width: 120px;
        }
        .stat-divider {
          display: none;
        }
        .invite-section {
          flex-direction: column;
          align-items: flex-start;
        }
        .invite-input {
          width: 160px;
        }
        .action-card {
          flex-direction: column;
        }
        .action-card-right {
          width: 100%;
        }
        .action-card-right button {
          width: 100%;
          justify-content: center;
        }
      }
      @media (max-width: 640px) {
        .hero-stats-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1px;
          background: rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          overflow: hidden;
        }
        .stat-block {
          background: rgba(255, 255, 255, 0.04);
        }
      }
    `,
  ],
})
export class EventUserDetailPageComponent implements OnInit {
  readonly facade = inject(EventUserDetailFacade);
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);

  readonly vm = this.facade.state;
  readonly isManager = this.facade.isManager;
  readonly canDeleteEvent = this.facade.canDeleteEvent;
  readonly deleteBlockedReason = this.facade.deleteBlockedReason;
  readonly canDeleteSelectedItem = this.facade.canDeleteSelectedItem;
  readonly deleteSelectedItemBlockedReason = this.facade.deleteSelectedItemBlockedReason;
  readonly filteredWishlist = this.facade.filteredWishlist;

  readonly archiveLoading = signal(false);

  ngOnInit(): void {
    this.facade.init();
  }

  readonly globalPercent = computed(() => {
    const d = this.vm().data;
    if (!d || !d.summary.totalTargetAmount) return 0;
    return Math.min(
      100,
      Math.round((d.summary.totalFundedAmount / d.summary.totalTargetAmount) * 100),
    );
  });

  archiveEvent(): void {
    const id = this.vm().data?.event?.id;
    if (!id || this.archiveLoading()) return;
    this.archiveLoading.set(true);
    this.http.patch(`${environment.apiBaseUrl}/events/${id}/archive`, {}).subscribe({
      next: () => {
        this.archiveLoading.set(false);
        this.toast.success('Événement archivé. Toutes les données sont conservées.');
        this.facade.init();
      },
      error: (err: any) => {
        this.archiveLoading.set(false);
        this.toast.error(err?.error?.message ?? "Impossible d'archiver cet événement.");
      },
    });
  }

  unarchiveEvent(): void {
    const id = this.vm().data?.event?.id;
    if (!id || this.archiveLoading()) return;
    this.archiveLoading.set(true);
    this.http.patch(`${environment.apiBaseUrl}/events/${id}/unarchive`, {}).subscribe({
      next: () => {
        this.archiveLoading.set(false);
        this.toast.success('Événement désarchivé.');
        this.facade.init();
      },
      error: (err: any) => {
        this.archiveLoading.set(false);
        this.toast.error(err?.error?.message ?? 'Impossible de désarchiver.');
      },
    });
  }

  fmt(amount: number): string {
    return formatAmount(amount);
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  formatRoleLabel(role: string): string {
    const map: Record<string, string> = {
      ORGANIZER: 'Organisateur',
      CO_ORGANIZER: 'Co-organisateur',
      GUEST: 'Invité',
    };
    return map[role] ?? role;
  }

  getRoleBadgeClass(role: string): string {
    if (role === 'ORGANIZER') return 'role-badge role-organizer';
    if (role === 'CO_ORGANIZER') return 'role-badge role-co-organizer';
    return 'role-badge role-guest';
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
}
