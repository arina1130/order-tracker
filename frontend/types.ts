export type OrderStatus =
  | 'ACCEPTED'
  | 'DIAGNOSTIC'
  | 'WAITING_PARTS'
  | 'IN_PROGRESS'
  | 'READY'
  | 'ISSUED';

export interface Client {
  id: string;
  phone: string;
  name?: string;
}

export interface StatusHistoryEntry {
  id: string;
  status: OrderStatus;
  note?: string;
  changedBy: string;
  createdAt: string;
}

export interface UsedPart {
  id: string;
  partId: string;
  quantity: number;
  priceAtMoment: string;
  part: { id: string; name: string; sku: string };
}

export interface Order {
  id: string;
  status: OrderStatus;
  description: string;
  toolName: string;
  price?: string;
  createdAt: string;
  readyDate?: string;
  client: Client;
  statusHistory: StatusHistoryEntry[];
  usedParts: UsedPart[];
}

export interface SparePart {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  minQuantity: number;
  purchasePrice: string;
  sellPrice: string;
  supplier?: string;
  lowStock: boolean;
}
