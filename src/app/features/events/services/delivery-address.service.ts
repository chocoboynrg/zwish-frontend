import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/types/api-response.types';

export interface DeliveryAddress {
  recipient: string;
  phone: string;
  address: string;
  city: string;
  instructions?: string;
}

export interface ResolvedDeliveryAddress {
  address: DeliveryAddress | null;
  source: 'event' | 'item' | null;
}

@Injectable({ providedIn: 'root' })
export class DeliveryAddressService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/events`;

  getEvent(eventId: number) {
    return this.http.get<ApiResponse<{ address: DeliveryAddress | null }>>(`${this.base}/${eventId}/delivery-address`)
      .pipe(map(response => response.data.address));
  }

  saveEvent(eventId: number, address: DeliveryAddress) {
    return this.http.put(`${this.base}/${eventId}/delivery-address`, address);
  }

  getItem(eventId: number, itemId: number) {
    return this.http.get<ApiResponse<ResolvedDeliveryAddress>>(`${this.base}/${eventId}/items/${itemId}/delivery-address`)
      .pipe(map(response => response.data));
  }

  saveItem(eventId: number, itemId: number, address: DeliveryAddress) {
    return this.http.put(`${this.base}/${eventId}/items/${itemId}/delivery-address`, address);
  }

  clearItem(eventId: number, itemId: number) {
    return this.http.delete(`${this.base}/${eventId}/items/${itemId}/delivery-address`);
  }
}
