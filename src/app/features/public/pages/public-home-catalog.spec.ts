import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { Subject, of } from 'rxjs';
import { CatalogProduct } from '../../catalog/models/catalog-product.model';
import { CatalogService } from '../../catalog/services/catalog.service';
import { PublicHomePageComponent } from './public-home-page.component';

describe('home catalogue preview', () => {
  const product = (id: number, status: CatalogProduct['status'] = 'ACTIVE'): CatalogProduct => ({
    id, name: `Cadeau ${id}`, slug: `cadeau-${id}`, estimatedPrice: 100,
    currencyCode: 'XOF', status,
  });
  let response: Subject<CatalogProduct[]>;
  let getProducts: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    response = new Subject<CatalogProduct[]>();
    getProducts = vi.fn(() => response.asObservable());
    TestBed.configureTestingModule({
      imports: [PublicHomePageComponent],
      providers: [provideRouter([]), { provide: CatalogService, useValue: { getProducts } }],
    });
    TestBed.overrideComponent(PublicHomePageComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
  });

  it('links up to four active products to their catalogue details', () => {
    const fixture = TestBed.createComponent(PublicHomePageComponent);
    fixture.detectChanges();
    expect(getProducts).toHaveBeenCalledWith(undefined, 'ACTIVE');
    expect(fixture.nativeElement.textContent).toContain('Chargement des produits');
    response.next([product(1), product(2, 'DRAFT'), product(3), product(4), product(5), product(6)]);
    response.complete();
    fixture.detectChanges();
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('.catalog-preview-card'));
    expect(links).toHaveLength(4);
    expect(links[0].getAttribute('href')).toBe('/catalog?item=1');
    expect(fixture.nativeElement.textContent).not.toContain('Cadeau 2');
  });

  it('distinguishes an error from an empty catalogue and can retry', () => {
    const fixture = TestBed.createComponent(PublicHomePageComponent);
    fixture.detectChanges();
    response.error(new Error('Unavailable'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Impossible de charger les produits');
    expect(fixture.nativeElement.textContent).not.toContain('Aucun produit disponible');
    getProducts.mockReturnValue(of([]));
    fixture.nativeElement.querySelector('.catalog-retry').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aucun produit disponible');
  });
});
