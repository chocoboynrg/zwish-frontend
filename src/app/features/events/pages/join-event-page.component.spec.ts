import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { TokenStorageService } from '../../../core/services/token-storage.service';
import { ToastService } from '../../../core/services/toast.service';
import { EventsService } from '../services/events.service';
import { ParticipantsService } from '../services/participants.service';
import { JoinEventPageComponent } from './join-event-page.component';

describe('joining an event', () => {
  const join = vi.fn();

  beforeEach(() => {
    join.mockReset();
    TestBed.configureTestingModule({
      imports: [JoinEventPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ shareToken: 'invite' }) } } },
        { provide: TokenStorageService, useValue: { getToken: () => 'token' } },
        { provide: ToastService, useValue: { success: vi.fn() } },
        {
          provide: EventsService,
          useValue: { getEventPreviewByShareToken: () => of({ id: 42, title: 'Anniversaire', eventDate: '2030-01-01' }) },
        },
        { provide: ParticipantsService, useValue: { joinByShareToken: join } },
      ],
    });
  });

  it('offers the event directly after joining and removes duplicate join buttons', () => {
    join.mockReturnValue(of({}));
    const fixture = TestBed.createComponent(JoinEventPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.joinEvent();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Vous avez rejoint l’événement');
    expect(fixture.nativeElement.querySelector('a[href="/app/events/42"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('button.primary-btn').length).toBe(0);
  });

  it('keeps the invitation visible and allows retry after a join error', () => {
    join.mockReturnValueOnce(throwError(() => ({ error: { message: 'Réessayez plus tard' } })))
      .mockReturnValueOnce(of({}));
    const fixture = TestBed.createComponent(JoinEventPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.joinEvent();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Anniversaire');
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Réessayez plus tard');
    fixture.componentInstance.joinEvent();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('a[href="/app/events/42"]')).toBeTruthy();
  });
});
