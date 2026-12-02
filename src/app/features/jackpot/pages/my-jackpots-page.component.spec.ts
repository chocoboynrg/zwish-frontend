import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { of, throwError } from 'rxjs';
import { ToastService } from '../../../core/services/toast.service';
import { JackpotRequestModalComponent } from '../components/jackpot-request-modal.component';
import { Jackpot } from '../models/jackpot.model';
import { JackpotService } from '../services/jackpot.service';
import { MyJackpotsPageComponent } from './my-jackpots-page.component';

describe('my jackpots', () => {
  const service = { getMine: vi.fn() };
  const jackpot: Jackpot = {
    id: 1, shareToken: 'test', title: 'Projet', description: null, purposeCategory: null,
    contributorMessage: null, imageUrl: null, targetAmount: 1000, collectedAmount: 0, legacyUnverifiedAmount: 0,
    currencyCode: 'XOF', deadlineAt: null, status: 'APPROVED', visibility: 'PRIVATE',
    reviewComment: null, reviewedAt: null, approvedAt: null, closedAt: null,
    createdAt: '2026-01-01', owner: { id: 1, name: 'Test' },
  };
  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [MyJackpotsPageComponent],
      providers: [
        provideRouter([]),
        { provide: JackpotService, useValue: service },
        { provide: ToastService, useValue: { error: vi.fn() } },
      ],
    });
    TestBed.overrideComponent(MyJackpotsPageComponent, {
      remove: { imports: [LucideAngularModule, JackpotRequestModalComponent] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
  });

  it('distinguishes a loading error from an empty list and allows retry', () => {
    service.getMine.mockReturnValueOnce(throwError(() => new Error('unavailable')))
      .mockReturnValueOnce(of([]));
    const fixture = TestBed.createComponent(MyJackpotsPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('Impossible');
    expect(fixture.nativeElement.textContent).not.toContain('Aucune cagnotte');
    fixture.nativeElement.querySelector('[role=alert] button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aucune cagnotte');
  });

  it('links to an approved collection and explains rejected requests', () => {
    service.getMine.mockReturnValue(of([
      jackpot, { ...jackpot, id: 2, status: 'REJECTED', reviewComment: 'Informations manquantes' },
    ]));
    const fixture = TestBed.createComponent(MyJackpotsPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toBe('/jackpot/test');
    expect(fixture.nativeElement.textContent).toContain('Motif : Informations manquantes');
  });
});
