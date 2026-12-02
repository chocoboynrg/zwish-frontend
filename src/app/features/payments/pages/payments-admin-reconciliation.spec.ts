import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { PaymentsAdminPageComponent } from './payments-admin-page.component';
import { AdminPaymentsService } from '../services/admin-payments.service';

describe('admin payment reconciliation', () => {
  it('filters the shadow zone on the server and exports the same filter', () => {
    TestBed.configureTestingModule({
      imports: [PaymentsAdminPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    TestBed.overrideComponent(PaymentsAdminPageComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(PaymentsAdminPageComponent);
    fixture.detectChanges();
    http.expectOne(req => req.url.endsWith('/payments/admin/all')).flush({
      data: { items: [], total: 0, summary: { totalCount: 0, page: 1, limit: 20 } },
    });
    fixture.componentInstance.statusFilter = 'SHADOW';
    fixture.componentInstance.loadPayments();
    const list = http.expectOne(req => req.url.endsWith('/payments/admin/all'));
    expect(list.request.params.get('shadow')).toBe('true');
    expect(list.request.params.has('status')).toBe(false);
    list.flush({
      data: { items: [{
        id: 8, provider: 'FEDAPAY', status: 'SUCCEEDED', amount: 500,
        currencyCode: 'XOF', manualRefundPending: true,
      }], total: 1, summary: { totalCount: 1, page: 1, limit: 20 } },
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("À l'ombre");
    TestBed.inject(AdminPaymentsService).exportCsv({ shadow: 'true' }).subscribe();
    const exportRequest = http.expectOne(req => req.url.endsWith('/payments/admin/export'));
    expect(exportRequest.request.params.get('shadow')).toBe('true');
    exportRequest.flush(new Blob());
    fixture.destroy();
    http.verify();
  });

  it('does not offer a fake refund for a successful FedaPay contribution', () => {
    TestBed.configureTestingModule({
      imports: [PaymentsAdminPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    TestBed.overrideComponent(PaymentsAdminPageComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(PaymentsAdminPageComponent);
    fixture.detectChanges();
    http.expectOne(req => req.url.endsWith('/payments/admin/all')).flush({
      data: { items: [{
        id: 1, provider: 'FEDAPAY', status: 'SUCCEEDED', amount: 500, currencyCode: 'XOF',
        providerTransactionId: '123', contribution: { id: 2, event: { title: 'Anniversaire' } },
      }], total: 1, summary: { totalCount: 1, page: 1, limit: 20 } },
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Simuler un remboursement');
    expect(fixture.nativeElement.textContent).not.toContain('Rembourser');
    fixture.destroy();
    http.verify();
  });

  it('distinguishes a loading error from an empty report and allows retrying', () => {
    TestBed.configureTestingModule({
      imports: [PaymentsAdminPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    TestBed.overrideComponent(PaymentsAdminPageComponent, {
      remove: { imports: [LucideAngularModule] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(PaymentsAdminPageComponent);
    fixture.detectChanges();
    http.expectOne(req => req.url.endsWith('/payments/admin/all')).flush({
      data: { items: [], total: 0, summary: { totalCount: 0, page: 1, limit: 20 } },
    });
    fixture.componentInstance.switchToReconciliation();
    http.expectOne(req => req.url.endsWith('/payments/admin/reconciliation'))
      .flush(null, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Impossible de charger les anomalies');
    expect(fixture.nativeElement.textContent).not.toContain('Aucune anomalie détectée');
    fixture.componentInstance.loadReconciliation();
    http.expectOne(req => req.url.endsWith('/payments/admin/reconciliation')).flush({
      data: { items: [], total: 0, summary: { totalCount: 0, highSeverityCount: 0, mediumSeverityCount: 0, lowSeverityCount: 0 } },
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aucune anomalie détectée');
    http.verify();
  });
});
