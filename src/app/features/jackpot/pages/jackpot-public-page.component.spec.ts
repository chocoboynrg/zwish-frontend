import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { of } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { JackpotContributeModalComponent } from '../components/jackpot-contribute-modal.component';
import { JackpotOrbitalSummaryComponent } from '../components/jackpot-orbital-summary.component';
import { JackpotSidebarPanelComponent } from '../components/jackpot-sidebar-panel.component';
import { Jackpot } from '../models/jackpot.model';
import { JackpotService } from '../services/jackpot.service';
import { JackpotPublicPageComponent } from './jackpot-public-page.component';

describe('public jackpot journey', () => {
  const jackpot: Jackpot = {
    id: 1, shareToken: 'test', title: 'Un beau projet', description: 'Notre histoire',
    purposeCategory: null, contributorMessage: null, imageUrl: null, targetAmount: 100,
    collectedAmount: 40, legacyUnverifiedAmount: 500, currencyCode: 'XOF', deadlineAt: null, status: 'APPROVED',
    visibility: 'PUBLIC', reviewComment: null, reviewedAt: null, approvedAt: null,
    closedAt: null, createdAt: '2026-01-01', owner: { id: 1, name: 'Test' },
  };
  const service = { getByShareToken: vi.fn() };

  beforeEach(() => {
    service.getByShareToken.mockReturnValue(of(jackpot));
    TestBed.configureTestingModule({
      imports: [JackpotPublicPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => 'test' } } } },
        { provide: JackpotService, useValue: service },
        { provide: AuthService, useValue: { getCurrentUserSnapshot: () => null } },
        { provide: ToastService, useValue: {} },
      ],
    });
    TestBed.overrideComponent(JackpotPublicPageComponent, {
      remove: { imports: [LucideAngularModule, JackpotContributeModalComponent, JackpotOrbitalSummaryComponent, JackpotSidebarPanelComponent] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
  });

  it('separates the historic amount and offers a contribution action', () => {
    const fixture = TestBed.createComponent(JackpotPublicPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Notre histoire');
    expect(fixture.nativeElement.textContent).toContain('Ancien montant enregistré à vérifier');
    expect(fixture.nativeElement.textContent).toContain('confirmation du paiement');
    expect(fixture.nativeElement.textContent).not.toContain('Soyez le premier');
    expect(fixture.nativeElement.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('40');
    fixture.nativeElement.querySelector('.story-cta').click();
    expect(fixture.componentInstance.showContribModal()).toBe(true);
  });

  it('does not offer the action for a closed jackpot', () => {
    service.getByShareToken.mockReturnValue(of({ ...jackpot, status: 'CLOSED' }));
    const fixture = TestBed.createComponent(JackpotPublicPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.story-cta')).toBeNull();
  });

  it('counts calendar days in UTC rather than local elapsed hours', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-01T23:59:59Z'));
    try {
      service.getByShareToken.mockReturnValue(of({ ...jackpot, deadlineAt: '2026-03-02' }));
      const fixture = TestBed.createComponent(JackpotPublicPageComponent);
      fixture.detectChanges();
      expect(fixture.componentInstance.daysRemaining()).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });
});
