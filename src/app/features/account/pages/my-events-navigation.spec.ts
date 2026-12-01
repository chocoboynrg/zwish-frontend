import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { BehaviorSubject, of } from 'rxjs';
import { vi } from 'vitest';
import { DashboardService } from '../services/dashboard.service';
import { MyContributionsService } from '../services/my-contributions.service';
import { MyEventsPageComponent } from './my-events-page.component';

describe('event list navigation', () => {
  it('opens the requested role and follows subsequent query changes', () => {
    const params = new BehaviorSubject(convertToParamMap({ view: 'organized' }));
    const route = { queryParamMap: params, snapshot: { queryParamMap: params.value } };
    const navigate = vi.fn();
    TestBed.configureTestingModule({
      imports: [MyEventsPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: route },
        { provide: Router, useValue: { navigate } },
        { provide: DashboardService, useValue: { getMyDashboard: () => of({ joinedEvents: [], organizedEvents: [] }) } },
        { provide: MyContributionsService, useValue: { getMine: () => of({ items: [] }) } },
      ],
    });
    TestBed.overrideComponent(MyEventsPageComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
    const fixture = TestBed.createComponent(MyEventsPageComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.mainTab()).toBe('organized');
    expect(fixture.nativeElement.textContent).toContain('Aucun événement à venir');
    fixture.componentInstance.selectMainTab('joined');
    expect(navigate).toHaveBeenCalledWith([], {
      relativeTo: route, queryParams: { view: 'joined' }, queryParamsHandling: 'merge',
    });
    params.next(convertToParamMap({ view: 'joined' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.mainTab()).toBe('joined');
    expect(fixture.nativeElement.textContent).toContain('Aucun événement rejoint');
  });
});
