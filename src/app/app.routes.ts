import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { superAdminGuard } from './core/guards/super-admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/public/pages/public-home-page.component').then(
            (m) => m.PublicHomePageComponent,
          ),
      },
      {
        path: 'how-it-works',
        loadComponent: () =>
          import('./features/public/pages/how-it-works-page.component').then(
            (m) => m.HowItWorksPageComponent,
          ),
      },
      {
        path: 'catalog',
        loadComponent: () =>
          import('./features/public/pages/public-catalog-page.component').then(
            (m) => m.PublicCatalogPageComponent,
          ),
      },
      {
        path: 'join/:shareToken',
        loadComponent: () =>
          import('./features/events/pages/join-event-page.component').then(
            (m) => m.JoinEventPageComponent,
          ),
      },
      {
        path: 'jackpot/:shareToken',
        loadComponent: () =>
          import('./features/jackpot/pages/jackpot-public-page.component').then(
            (m) => m.JackpotPublicPageComponent,
          ),
      },
      {
        path: 'jackpots',
        loadComponent: () =>
          import('./features/jackpot/pages/jackpot-list-public-page.component').then(
            (m) => m.JackpotListPublicPageComponent,
          ),
      },
    ],
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login-page.component').then((m) => m.LoginPageComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register-page.component').then((m) => m.RegisterPageComponent),
  },
  {
    path: 'check-email',
    loadComponent: () =>
      import('./features/auth/check-email-page.component').then((m) => m.CheckEmailPageComponent),
  },
  {
    path: 'verify-email',
    loadComponent: () =>
      import('./features/auth/verify-email-page.component').then((m) => m.VerifyEmailPageComponent),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./features/auth/forgot-password-page.component').then(
        (m) => m.ForgotPasswordPageComponent,
      ),
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./features/auth/reset-password-page.component').then(
        (m) => m.ResetPasswordPageComponent,
      ),
  },
  {
    path: 'app',
    loadComponent: () =>
      import('./layout/user-layout.component').then((m) => m.UserLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/account/pages/my-dashboard-page.component').then(
            (m) => m.MyDashboardPageComponent,
          ),
      },
      {
        path: 'contributions',
        loadComponent: () =>
          import('./features/account/pages/my-contributions-page.component').then(
            (m) => m.MyContributionsPageComponent,
          ),
      },
      {
        path: 'payments',
        loadComponent: () =>
          import('./features/account/pages/my-payments-page.component').then(
            (m) => m.MyPaymentsPageComponent,
          ),
      },
      {
        path: 'payments/:id',
        loadComponent: () =>
          import('./features/account/pages/payment-detail-page.component').then(
            (m) => m.PaymentDetailPageComponent,
          ),
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/pages/notifications-page.component').then(
            (m) => m.NotificationsPageComponent,
          ),
      },
      {
        path: 'product-requests',
        loadComponent: () =>
          import('./features/product-requests/pages/product-requests-page.component').then(
            (m) => m.ProductRequestsPageComponent,
          ),
      },
      {
        path: 'events',
        loadComponent: () =>
          import('./features/account/pages/my-events-page.component').then(
            (m) => m.MyEventsPageComponent,
          ),
      },
      {
        path: 'events/new',
        loadComponent: () =>
          import('./features/account/pages/create-user-event-page.component').then(
            (m) => m.CreateUserEventPageComponent,
          ),
      },
      {
        path: 'events/:id',
        loadComponent: () =>
          import('./features/account/pages/event-user-detail-page.component').then(
            (m) => m.EventUserDetailPageComponent,
          ),
      },
      {
        path: 'jackpot',
        loadComponent: () =>
          import('./features/jackpot/pages/my-jackpots-page.component').then(
            (m) => m.MyJackpotsPageComponent,
          ),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/account/pages/my-profile-page.component').then(
            (m) => m.MyProfilePageComponent,
          ),
      },
      {
        path: 'reservations',
        loadComponent: () =>
          import('./features/account/pages/my-reservations-page.component').then(
            (m) => m.MyReservationsPageComponent,
          ),
      },
      {
        path: 'delivery/:wishlistItemId',
        loadComponent: () =>
          import('./features/delivery-options/pages/delivery-selection-page.component').then(
            (m) => m.DeliverySelectionPageComponent,
          ),
      },
    ],
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./layout/admin-layout/admin-layout.component').then((m) => m.AdminLayoutComponent),
    canActivate: [authGuard, adminGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/dashboard/admin-dashboard-page.component').then(
            (m) => m.AdminDashboardPageComponent,
          ),
      },
      {
        path: 'events',
        loadComponent: () =>
          import('./features/events/pages/events-admin-page.component').then(
            (m) => m.EventsAdminPageComponent,
          ),
      },
      {
        path: 'events/:id',
        loadComponent: () =>
          import('./features/events/pages/event-detail-admin-page.component').then(
            (m) => m.EventDetailAdminPageComponent,
          ),
      },
      {
        path: 'catalog',
        loadComponent: () =>
          import('./features/catalog/pages/catalog-admin-page.component').then(
            (m) => m.CatalogAdminPageComponent,
          ),
      },
      {
        path: 'catalog-sales',
        loadComponent: () =>
          import('./features/catalog/pages/catalog-sales-admin-page.component').then(
            (m) => m.CatalogSalesAdminPageComponent,
          ),
        canActivate: [superAdminGuard],
      },
      {
        path: 'wishlist-tracker',
        loadComponent: () =>
          import('./features/events/pages/wishlist-tracker-admin-page.component').then(
            (m) => m.WishlistTrackerAdminPageComponent,
          ),
      },
      {
        path: 'product-requests/assignment',
        loadComponent: () =>
          import('./features/product-requests/pages/product-requests-assignment-page.component').then(
            (m) => m.ProductRequestsAssignmentPageComponent,
          ),
        canActivate: [superAdminGuard],
      },
      {
        path: 'product-requests',
        loadComponent: () =>
          import('./features/product-requests/pages/product-requests-admin-page.decoupled.component').then(
            (m) => m.ProductRequestsAdminPageDecoupledComponent,
          ),
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/pages/notifications-admin-page.component').then(
            (m) => m.NotificationsAdminPageComponent,
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/users/pages/users-admin-page.component').then(
            (m) => m.UsersAdminPageComponent,
          ),
      },
      {
        path: 'users/:id',
        loadComponent: () =>
          import('./features/users/pages/user-detail-admin-page.component').then(
            (m) => m.UserDetailAdminPageComponent,
          ),
      },
      {
        path: 'payments',
        loadComponent: () =>
          import('./features/payments/pages/payments-admin-page.component').then(
            (m) => m.PaymentsAdminPageComponent,
          ),
      },
      {
        path: 'payments/:id',
        loadComponent: () =>
          import('./features/payments/pages/payment-detail-admin-page.component').then(
            (m) => m.PaymentDetailAdminPageComponent,
          ),
      },
      {
        path: 'audit',
        loadComponent: () =>
          import('./features/audit/pages/audit-logs-admin-page.component').then(
            (m) => m.AuditLogsAdminPageComponent,
          ),
      },
      {
        path: 'reconciliation',
        loadComponent: () =>
          import('./features/payments/pages/reconciliation-admin-page.component').then(
            (m) => m.ReconciliationAdminPageComponent,
          ),
      },
      {
        path: 'jackpot',
        loadComponent: () =>
          import('./features/jackpot/pages/jackpot-admin-page.component').then(
            (m) => m.JackpotAdminPageComponent,
          ),
      },
      {
        path: 'jackpot/:id',
        loadComponent: () =>
          import('./features/jackpot/pages/jackpot-detail-admin-page.component').then(
            (m) => m.JackpotDetailAdminPageComponent,
          ),
      },
      {
        path: 'promotions',
        loadComponent: () =>
          import('./features/promotions/pages/promotions-admin-page.component').then(
            (m) => m.PromotionsAdminPageComponent,
          ),
      },
      {
        path: 'purchase-orders',
        loadComponent: () =>
          import('./features/purchase-orders/pages/purchase-orders-admin-page.component').then(
            (m) => m.PurchaseOrdersAdminPageComponent,
          ),
      },
      {
        path: 'delivery-options',
        loadComponent: () =>
          import('./features/delivery-options/pages/delivery-options-admin-page.component').then(
            (m) => m.DeliveryOptionsAdminPageComponent,
          ),
      },
      {
        path: 'delivery-pending',
        loadComponent: () =>
          import('./features/delivery-options/pages/pending-delivery-selections-page.component').then(
            (m) => m.PendingDeliverySelectionsPageComponent,
          ),
      },
      {
        path: 'delivery-date-pending',
        loadComponent: () =>
          import('./features/delivery-options/pages/pending-admin-delivery-date-page.component').then(
            (m) => m.PendingAdminDeliveryDatePageComponent,
          ),
      },
      {
        path: 'delivery-rules/:wishlistItemId',
        loadComponent: () =>
          import('./features/delivery-options/pages/delivery-rules-page.component').then(
            (m) => m.DeliveryRulesPageComponent,
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
