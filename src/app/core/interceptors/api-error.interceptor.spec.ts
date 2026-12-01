import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Component } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { TokenStorageService } from '../services/token-storage.service';
import { authInterceptor } from './auth.interceptor';
import { apiErrorInterceptor } from './api-error.interceptor';

@Component({ template: '' })
class LoginStubComponent {}

describe('session expiry interceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let auth: AuthService;
  let storage: TokenStorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'login', component: LoginStubComponent }]),
        provideHttpClient(withInterceptors([authInterceptor, apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    storage = TestBed.inject(TokenStorageService);
    storage.setToken('old-token');
    storage.setUser({
      id: 1, name: 'Test', email: 'test@example.test', platformRole: 'USER',
      phoneNumber: null, avatarUrl: null, emailVerified: true, emailVerifiedAt: null,
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => { backend.verify(); localStorage.clear(); });

  it('clears storage and the in-memory user on an authenticated 401, including blob responses', () => {
    http.get('/api/payments/export', { responseType: 'blob' }).subscribe({ error: () => {} });
    backend.expectOne('/api/payments/export').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(storage.getToken()).toBeNull();
    expect(auth.getCurrentUserSnapshot()).toBeNull();
  });

  it('does not log out a newer session when an older request fails', () => {
    http.get('/api/payments/me').subscribe({ error: () => {} });
    storage.setToken('new-token');
    backend.expectOne('/api/payments/me').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(storage.getToken()).toBe('new-token');
    expect(auth.getCurrentUserSnapshot()?.id).toBe(1);
  });

  it('does not restore an old user when a profile response arrives after logout', () => {
    auth.me().subscribe();
    auth.logout();
    backend.expectOne((request) => request.url.endsWith('/auth/me')).flush({
      data: { item: { id: 1, name: 'Test', email: 'test@example.test', platformRole: 'USER' } },
    });
    expect(storage.getUser()).toBeNull();
    expect(auth.getCurrentUserSnapshot()).toBeNull();
  });

  it('does not log out on an unauthenticated login failure or network error', () => {
    http.post('/api/auth/login', {}).subscribe({ error: () => {} });
    backend.expectOne('/api/auth/login').flush(null, { status: 401, statusText: 'Unauthorized' });
    http.get('/api/payments/me').subscribe({ error: () => {} });
    backend.expectOne('/api/payments/me').flush(null, { status: 503, statusText: 'Unavailable' });
    expect(storage.getToken()).toBe('old-token');
    expect(auth.getCurrentUserSnapshot()?.id).toBe(1);
  });
});
