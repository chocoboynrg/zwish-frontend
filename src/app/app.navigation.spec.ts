import { importProvidersFrom } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CreditCard, Eye, EyeOff, Gift, Link, LucideAngularModule } from 'lucide-angular';
import { routes } from './app.routes';
import { TokenStorageService } from './core/services/token-storage.service';

describe('lazy route navigation', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        importProvidersFrom(LucideAngularModule.pick({ CreditCard, Eye, EyeOff, Gift, Link })),
      ],
    });
  });

  afterEach(() => localStorage.clear());

  it('redirects an unauthenticated user from a protected route to login', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/app/payments');
    expect(TestBed.inject(Router).url).toBe('/login');
    expect(harness.routeNativeElement?.textContent).toContain('Connexion');
  });

  it('does not allow a regular user to enter admin routes', async () => {
    const storage = TestBed.inject(TokenStorageService);
    storage.setToken('test-token');
    storage.setUser({
      id: 1,
      name: 'Test',
      email: 'test@example.test',
      platformRole: 'USER',
      phoneNumber: null,
      avatarUrl: null,
      emailVerified: true,
      emailVerifiedAt: null,
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/admin/payments');
    expect(TestBed.inject(Router).url).toBe('/login');
    expect(harness.routeNativeElement?.textContent).toContain('Connexion');
  });

  it('navigates to the password recovery page', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/forgot-password');
    expect(harness.routeNativeElement?.textContent).toContain('Mot de passe oublié');
  });
});
