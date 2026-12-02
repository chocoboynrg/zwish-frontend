import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA, SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../../core/services/auth.service';
import { Jackpot } from '../models/jackpot.model';
import { JackpotContributeModalComponent } from './jackpot-contribute-modal.component';

describe('jackpot contribution payment', () => {
  const jackpot: Jackpot = {
    id: 1, shareToken: 'dc139d10-0d45-4f66-87e1-9ae98276d962', title: 'Projet',
    description: null, purposeCategory: null, contributorMessage: null, imageUrl: null,
    targetAmount: 10000, collectedAmount: 0, legacyUnverifiedAmount: 0, currencyCode: 'XOF',
    deadlineAt: null, status: 'APPROVED', visibility: 'PRIVATE', reviewComment: null,
    reviewedAt: null, approvedAt: null, closedAt: null, createdAt: '2026-01-01',
    owner: { id: 1, name: 'Test' },
  };
  const auth = { isAuthenticated: vi.fn() };
  let http: HttpTestingController;
  let component: JackpotContributeModalComponent;
  let fixture: ComponentFixture<JackpotContributeModalComponent>;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [JackpotContributeModalComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), { provide: AuthService, useValue: auth }],
    });
    TestBed.overrideComponent(JackpotContributeModalComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(JackpotContributeModalComponent);
    component = fixture.componentInstance;
    component.jackpot = jackpot;
    component.show = true;
    component.initialAmount = 500;
    component.ngOnChanges({ show: new SimpleChange(false, true, true) });
  });

  afterEach(() => http.verify());

  it('disables submission when the feature is unavailable', () => {
    http.expectOne(req => req.url.endsWith('/payments/jackpot/availability')).flush({ success: true, data: { enabled: false } });
    component.submit();
    expect(component.available()).toBe(false);
    http.expectNone(req => req.url.endsWith('/payments/jackpot/1/init'));
  });

  it('shows the payment confirmation information without a fee warning', () => {
    http.expectOne(req => req.url.endsWith('/payments/jackpot/availability')).flush({ success: true, data: { enabled: true } });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('La contribution apparaît après confirmation du paiement');
    expect(fixture.nativeElement.textContent).not.toContain('Des frais de paiement peuvent s’ajouter');
  });

  it('returns unauthenticated users to the shared jackpot after login', () => {
    http.expectOne(req => req.url.endsWith('/payments/jackpot/availability')).flush({ success: true, data: { enabled: true } });
    auth.isAuthenticated.mockReturnValue(false);
    component.submit();
    expect(navigate).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: `/jackpot/${jackpot.shareToken}` } });
  });

  it('sends the private share token and opens a payment already confirmed', () => {
    http.expectOne(req => req.url.endsWith('/payments/jackpot/availability')).flush({ success: true, data: { enabled: true } });
    auth.isAuthenticated.mockReturnValue(true);
    component.submit();
    const req = http.expectOne(req => req.url.endsWith('/payments/jackpot/1/init'));
    expect(req.request.body).toEqual({ amount: 500, message: undefined, isAnonymous: false, shareToken: jackpot.shareToken });
    req.flush({ success: true, data: { item: { id: 9, status: 'SUCCEEDED', paymentUrl: null } } });
    expect(navigate).toHaveBeenCalledWith(['/app/payments', 9]);
  });

  it('reports an uncertain or conflicting session without claiming success', () => {
    http.expectOne(req => req.url.endsWith('/payments/jackpot/availability')).flush({ success: true, data: { enabled: true } });
    auth.isAuthenticated.mockReturnValue(true);
    component.submit();
    http.expectOne(req => req.url.endsWith('/payments/jackpot/1/init'))
      .flush({ message: 'Paiement en cours de vérification.' }, { status: 409, statusText: 'Conflict' });
    expect(component.error()).toContain('vérification');
    expect(component.loading()).toBe(false);
  });
});
