import { TestBed } from '@angular/core/testing';
import { Route } from '@angular/router';
import { routes } from './app.routes';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { superAdminGuard } from './core/guards/super-admin.guard';

describe('lazy routes', () => {
  const expected: Record<string, string> = {
    'public:': 'PublicHomePageComponent',
    'public:how-it-works': 'HowItWorksPageComponent',
    'public:catalog': 'PublicCatalogPageComponent',
    'public:join/:shareToken': 'JoinEventPageComponent',
    'public:jackpot/:shareToken': 'JackpotPublicPageComponent',
    'public:jackpots': 'JackpotListPublicPageComponent',
    'root:login': 'LoginPageComponent',
    'root:register': 'RegisterPageComponent',
    'root:check-email': 'CheckEmailPageComponent',
    'root:verify-email': 'VerifyEmailPageComponent',
    'root:forgot-password': 'ForgotPasswordPageComponent',
    'root:reset-password': 'ResetPasswordPageComponent',
    'app:': 'MyDashboardPageComponent',
    'app:contributions': 'MyContributionsPageComponent',
    'app:payments': 'MyPaymentsPageComponent',
    'app:payments/:id': 'PaymentDetailPageComponent',
    'app:notifications': 'NotificationsPageComponent',
    'app:product-requests': 'ProductRequestsPageComponent',
    'app:events': 'MyEventsPageComponent',
    'app:events/new': 'CreateUserEventPageComponent',
    'app:events/:id': 'EventUserDetailPageComponent',
    'app:jackpot': 'MyJackpotsPageComponent',
    'app:profile': 'MyProfilePageComponent',
    'app:reservations': 'MyReservationsPageComponent',
    'app:delivery/:wishlistItemId': 'DeliverySelectionPageComponent',
    'admin:': 'AdminDashboardPageComponent',
    'admin:events': 'EventsAdminPageComponent',
    'admin:events/:id': 'EventDetailAdminPageComponent',
    'admin:catalog': 'CatalogAdminPageComponent',
    'admin:catalog-sales': 'CatalogSalesAdminPageComponent',
    'admin:wishlist-tracker': 'WishlistTrackerAdminPageComponent',
    'admin:product-requests/assignment': 'ProductRequestsAssignmentPageComponent',
    'admin:product-requests': 'ProductRequestsAdminPageDecoupledComponent',
    'admin:notifications': 'NotificationsAdminPageComponent',
    'admin:users': 'UsersAdminPageComponent',
    'admin:users/:id': 'UserDetailAdminPageComponent',
    'admin:payments': 'PaymentsAdminPageComponent',
    'admin:payments/:id': 'PaymentDetailAdminPageComponent',
    'admin:audit': 'AuditLogsAdminPageComponent',
    'admin:reconciliation': 'ReconciliationAdminPageComponent',
    'admin:jackpot': 'JackpotAdminPageComponent',
    'admin:jackpot/:id': 'JackpotDetailAdminPageComponent',
    'admin:promotions': 'PromotionsAdminPageComponent',
    'admin:purchase-orders': 'PurchaseOrdersAdminPageComponent',
    'admin:delivery-options': 'DeliveryOptionsAdminPageComponent',
    'admin:delivery-pending': 'PendingDeliverySelectionsPageComponent',
    'admin:delivery-date-pending': 'PendingAdminDeliveryDatePageComponent',
    'admin:delivery-rules/:wishlistItemId': 'DeliveryRulesPageComponent',
  };

  it('loads every public, user, admin and layout component from its route', async () => {
    const publicLayout = routes.find((route) => route.path === '' && route.children)!;
    const app = routes.find((route) => route.path === 'app')!;
    const admin = routes.find((route) => route.path === 'admin')!;
    const actual: Array<[string, Route]> = [
      ...publicLayout.children!.map((route): [string, Route] => [`public:${route.path}`, route]),
      ...routes
        .filter((route) => route.loadComponent && !route.children)
        .map((route): [string, Route] => [`root:${route.path}`, route]),
      ...app.children!.map((route): [string, Route] => [`app:${route.path}`, route]),
      ...admin.children!.map((route): [string, Route] => [`admin:${route.path}`, route]),
    ];
    expect(actual.map(([key]) => key).sort()).toEqual(Object.keys(expected).sort());

    for (const [key, route] of actual) {
      expect(route.loadComponent, key).toBeDefined();
      const component = await TestBed.runInInjectionContext(() => route.loadComponent!());
      expect(component, key).toHaveProperty(
        'name',
        expect.stringMatching(new RegExp(`^_?${expected[key]}$`)),
      );
    }

    for (const [route, name] of [
      [publicLayout, 'PublicLayoutComponent'],
      [app, 'UserLayoutComponent'],
      [admin, 'AdminLayoutComponent'],
    ] as Array<[Route, string]>) {
      const component = await TestBed.runInInjectionContext(() => route.loadComponent!());
      expect(component).toHaveProperty('name', expect.stringMatching(new RegExp(`^_?${name}$`)));
    }
  });

  it('preserves the access guards and the fallback route', () => {
    const app = routes.find((route) => route.path === 'app')!;
    const admin = routes.find((route) => route.path === 'admin')!;
    expect(app.canActivate).toEqual([authGuard]);
    expect(admin.canActivate).toEqual([authGuard, adminGuard]);
    expect(
      admin
        .children!.filter((route) => route.canActivate?.includes(superAdminGuard))
        .map((route) => route.path)
        .sort(),
    ).toEqual(['catalog-sales', 'product-requests/assignment']);
    expect(routes.at(-1)).toMatchObject({ path: '**', redirectTo: '' });
  });
});
