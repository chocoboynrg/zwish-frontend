import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ForgotPasswordPageComponent } from './forgot-password-page.component';
import { ResetPasswordPageComponent } from './reset-password-page.component';

describe('password reset pages', () => {
  let http: HttpTestingController;
  const token = 'a'.repeat(64);

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ForgotPasswordPageComponent, ResetPasswordPageComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('submits a recovery request and displays a generic confirmation', () => {
    const fixture = TestBed.createComponent(ForgotPasswordPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.form.setValue({ email: 'test@example.test' });
    fixture.componentInstance.submit();
    const req = http.expectOne((r) => r.url.endsWith('/auth/forgot-password'));
    expect(req.request.body).toEqual({ email: 'test@example.test' });
    req.flush({ message: 'Demande reçue', data: {} });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Si un compte correspond');
  });

  it('rejects mismatched passwords and submits a valid reset', () => {
    window.history.replaceState(null, '', `/#token=${token}`);
    const fixture = TestBed.createComponent(ResetPasswordPageComponent);
    fixture.detectChanges();
    expect(window.location.hash).toBe('');
    fixture.componentInstance.form.setValue({ password: 'password123', confirmation: 'different' });
    fixture.componentInstance.submit();
    http.expectNone((r) => r.url.endsWith('/auth/reset-password'));
    fixture.componentInstance.form.setValue({ password: 'password123', confirmation: 'password123' });
    fixture.componentInstance.submit();
    const req = http.expectOne((r) => r.url.endsWith('/auth/reset-password'));
    expect(req.request.body).toEqual({ token, password: 'password123' });
    req.flush({ message: 'Terminé', data: {} });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Mot de passe modifié');
  });
});
