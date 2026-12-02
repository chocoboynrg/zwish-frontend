import { TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { of, throwError } from 'rxjs';
import { DeliveryAddressService } from '../../../events/services/delivery-address.service';
import { EventDeliveryAddressComponent } from './event-delivery-address.component';

describe('event delivery addresses', () => {
  const service = { getEvent: vi.fn(), getItem: vi.fn(), saveEvent: vi.fn(), saveItem: vi.fn(), clearItem: vi.fn() };
  const common = { recipient: 'Marie', phone: '1234', address: 'Rue A', city: 'Cotonou' };

  beforeEach(() => {
    vi.resetAllMocks();
    service.getEvent.mockReturnValue(of(common));
    service.getItem.mockReturnValue(of({ address: common, source: 'event' }));
    service.saveItem.mockReturnValue(of({}));
    service.clearItem.mockReturnValue(of({}));
    TestBed.configureTestingModule({
      imports: [EventDeliveryAddressComponent],
      providers: [{ provide: DeliveryAddressService, useValue: service }],
    });
  });

  it('lets a manager save an item-specific address and restore the common address', async () => {
    const fixture = TestBed.createComponent(EventDeliveryAddressComponent);
    fixture.componentInstance.eventId = 4;
    fixture.detectChanges();
    fixture.componentInstance.selectScope('8');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Ce cadeau utilise l’adresse commune');
    await fixture.whenStable();
    fixture.componentInstance.save(fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm));
    expect(service.saveItem).toHaveBeenCalledWith(4, 8, expect.objectContaining(common));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Adresse spécifique à ce cadeau');
    fixture.componentInstance.useEventAddress();
    expect(service.clearItem).toHaveBeenCalledWith(4, 8);
  });

  it('shows loading errors rather than an empty address form', () => {
    service.getEvent.mockReturnValue(throwError(() => new Error('unavailable')));
    const fixture = TestBed.createComponent(EventDeliveryAddressComponent);
    fixture.componentInstance.eventId = 4;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('Impossible');
    expect(fixture.nativeElement.querySelector('form')).toBeNull();
    service.getEvent.mockReturnValue(of(common));
    fixture.nativeElement.querySelector('[role=alert] + button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('form')).toBeTruthy();
  });
});
