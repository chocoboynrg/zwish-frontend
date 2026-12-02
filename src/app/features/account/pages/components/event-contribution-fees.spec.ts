import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LucideAngularModule } from 'lucide-angular';
import { EventContributionModalComponent } from './event-contribution-modal.component';

describe('event contribution submission', () => {
  it('submits the original amount without a fee warning', () => {
    TestBed.configureTestingModule({
      imports: [EventContributionModalComponent],
    });
    TestBed.overrideComponent(EventContributionModalComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
    const fixture = TestBed.createComponent(EventContributionModalComponent);
    const component = fixture.componentInstance;
    component.show = true;
    component.item = {
      id: 1, name: 'Cadeau', price: 1000, quantity: 1, targetAmount: 1000,
      fundedAmount: 0, remainingAmount: 1000, fundingStatus: 'NOT_FUNDED',
      reservationMode: 'NONE', isReserved: false,
    };
    component.contributionAmount = 500;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Des frais de paiement peuvent s’ajouter');
    const submit = vi.spyOn(component.submit, 'emit');
    component.submitIfValid(1);
    expect(submit).toHaveBeenCalledWith(1);
    expect(component.contributionAmount).toBe(500);
    fixture.destroy();
  });
});
