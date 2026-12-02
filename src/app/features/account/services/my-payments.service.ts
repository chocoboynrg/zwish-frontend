import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/types/api-response.types';

export interface CreatePaymentPayload {
  contributionId: number;
  provider: string;
  paymentMethod: string;
}

export interface MyPaymentItem {
  id: number;
  provider: string;
  providerTransactionId?: string | null;
  providerReference?: string | null;
  paymentMethod?: string | null;
  amount: number;
  currencyCode: string;
  status: string;
  paymentUrl?: string | null;
  failureReason?: string | null;
  initiatedAt?: string | null;
  expiresAt?: string | null; 
  confirmedAt?: string | null;
  failedAt?: string | null;
  refundedAt?: string | null;
  createdAt: string;
  jackpot?: { title: string; shareToken: string } | null;
  contribution?: {
    id: number;
    status: string;
    amount: number;
    event?: {
      id: number;
      title: string;
      eventDate?: string | null;
    } | null;
    wishlistItem?: {
      id: number;
      title?: string;
      name?: string;
      fundingStatus?: string;
    } | null;
  } | null;
}

export interface MyPaymentsResponse {
  items: MyPaymentItem[];
  total: number;
  summary?: {
    totalCount: number;
    succeededCount: number;
    pendingCount: number;
    failedCount: number;
    totalSucceededAmount: number;
    currencyCode?: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class MyPaymentsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiBaseUrl;

  getMine(page = 1, filter = 'ALL'): Observable<MyPaymentsResponse> {
    let params = new HttpParams().set('page', page).set('limit', 10);
    if (filter === 'IN_PROGRESS') {
      params = params.set('statusGroup', 'PENDING');
    } else if (filter !== 'ALL') {
      params = params.set('status', filter);
    }
    return this.http
      .get<ApiResponse<MyPaymentsResponse>>(`${this.apiUrl}/payments/me`, { params })
      .pipe(map((response) => response.data));
  }

  getOne(id: number): Observable<MyPaymentItem> {
    return this.http
      .get<ApiResponse<{ item: MyPaymentItem }>>(`${this.apiUrl}/payments/${id}`)
      .pipe(map((response) => response.data.item));
  }

  createPayment(payload: CreatePaymentPayload): Observable<MyPaymentItem> {
    return this.http
      .post<ApiResponse<{ item: MyPaymentItem }>>(`${this.apiUrl}/payments`, payload)
      .pipe(map((response) => response.data.item));
  }

  mockSucceed(id: number): Observable<MyPaymentItem> {
    return this.http
      .post<ApiResponse<{ item: MyPaymentItem }>>(`${this.apiUrl}/payments/${id}/mock-succeed`, {})
      .pipe(map((response) => response.data.item));
  }
}
