import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { DashboardService } from '../../account/services/dashboard.service';
import { UserWishlistItemService } from '../../account/services/user-wishlist-item.service';
import { CatalogService } from '../../catalog/services/catalog.service';
import { EventsService } from '../../events/services/events.service';
import { PublicCatalogCardComponent } from '../components/public-catalog-card.component';
import { WishlistDrawerService } from '../services/wishlist-drawer.service';
import { PublicCatalogPageComponent } from './public-catalog-page.component';

describe('catalog navigation', () => {
  it('distinguishes loading errors from empty results and retries', () => {
    const getProducts = vi.fn()
      .mockReturnValueOnce(throwError(() => new Error('offline')))
      .mockReturnValueOnce(of([]));
    TestBed.configureTestingModule({
      imports: [PublicCatalogPageComponent],
      providers: [
        provideRouter([]),
        { provide: CatalogService, useValue: { getThemes: () => of([]), getProducts } },
        { provide: AuthService, useValue: {} },
        { provide: ToastService, useValue: { error: vi.fn() } },
        { provide: DashboardService, useValue: {} },
        { provide: UserWishlistItemService, useValue: {} },
        { provide: EventsService, useValue: {} },
        { provide: WishlistDrawerService, useValue: {} },
      ],
    });
    TestBed.overrideComponent(PublicCatalogPageComponent, {
      remove: { imports: [LucideAngularModule, PublicCatalogCardComponent] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
    const fixture = TestBed.createComponent(PublicCatalogPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Impossible de charger');
    expect(fixture.nativeElement.textContent).not.toContain('Aucun résultat');
    const filters = fixture.nativeElement.querySelector('.mobile-filter-toggle') as HTMLButtonElement;
    expect(filters.getAttribute('aria-expanded')).toBe('false');
    filters.click();
    fixture.detectChanges();
    expect(filters.getAttribute('aria-expanded')).toBe('true');
    fixture.nativeElement.querySelector('[role="alert"] button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Aucun résultat');
  });
});
