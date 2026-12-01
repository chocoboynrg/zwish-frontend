import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LucideAngularModule } from 'lucide-angular';
import { EventWishlistSectionComponent } from './event-wishlist-section.component';
import { UserEventView } from '../../../events/services/events.service';

describe('empty event gift list', () => {
  const data: UserEventView = {
    event: { id: 1, title: 'Fête', eventDate: '2030-01-01', isArchived: false, archivedAt: null },
    accessRole: 'ORGANIZER',
    summary: { participantsCount: 0, totalItems: 0, totalTargetAmount: 0, totalFundedAmount: 0, totalRemainingAmount: 0 },
    wishlist: [],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [EventWishlistSectionComponent] });
    TestBed.overrideComponent(EventWishlistSectionComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
  });

  it('guides managers to the catalogue', () => {
    const fixture = TestBed.createComponent(EventWishlistSectionComponent);
    fixture.componentInstance.data = data;
    fixture.componentInstance.isManager = true;
    let opened = false;
    fixture.componentInstance.openCatalog.subscribe(() => { opened = true; });
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.empty-catalog-btn').click();
    expect(opened).toBe(true);
  });

  it('does not offer guests or archived events an add action', () => {
    const fixture = TestBed.createComponent(EventWishlistSectionComponent);
    fixture.componentInstance.data = data;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("L'organisateur n'a pas encore ajouté");
    expect(fixture.nativeElement.querySelector('.empty-catalog-btn')).toBeNull();
    const archived = TestBed.createComponent(EventWishlistSectionComponent);
    archived.componentInstance.data = { ...data, event: { ...data.event, isArchived: true } };
    archived.componentInstance.isManager = true;
    archived.detectChanges();
    expect(archived.nativeElement.querySelector('.empty-catalog-btn')).toBeNull();
    expect(archived.nativeElement.textContent).toContain('Cette liste de cadeaux est vide');
  });
});
