export type PurchaseOrderStatus = 'PENDING' | 'ORDERED' | 'RECEIVED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';

export interface PurchaseDetails {
  purchaseMethod: 'LOCAL' | 'ONLINE' | null;
  purchaseOrigin: 'LOCAL' | 'FOREIGN' | null;
  supplier: string | null;
  supplierReference: string | null;
  supplierPayment: 'UNPAID' | 'PAID' | null;
  supplierPaidDate: string | null;
  expectedReceiptDate: string | null;
}

export interface PurchaseOrderEvent {
  id: number;
  title: string;
  eventDate?: string;
}

export interface PurchaseOrderItem {
  id: number;
  name: string;
  fundedAmount: number;
  targetAmount: number;
  quantity: number;
}

export interface PurchaseOrderCatalogProduct {
  id: number;
  name: string;
  slug: string;
  referenceUrl?: string | null;
  mainImageUrl?: string | null;
}

export interface PurchaseOrder extends PurchaseDetails {
  id: number;
  itemName: string;
  status: PurchaseOrderStatus;
  totalAmount: number;
  currencyCode: string;
  quantity: number;
  adminNotes: string | null;
  event: PurchaseOrderEvent;
  wishlistItem: PurchaseOrderItem | null;
  catalogProduct: PurchaseOrderCatalogProduct | null;
  orderedAt: string | null;
  receivedAt: string | null;
  outForDeliveryAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
}
