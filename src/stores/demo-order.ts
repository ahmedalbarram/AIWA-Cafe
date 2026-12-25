import { create } from "zustand";
import type { CartLine } from "@/components/home-bag";

export type PickupSlot = "asap" | "30min" | "60min";
export type PaymentMethod = "counter" | "card-on-pickup";

export interface DemoReceiptLine extends CartLine {
  unitPrice: number;
  lineTotal: number;
}

export interface DemoReceipt {
  reference: string;
  createdAt: string;
  branchId: "stanley" | "sidi-gaber";
  pickupSlot: PickupSlot;
  paymentMethod: PaymentMethod;
  customerName: string;
  customerPhone: string;
  notes: string;
  lines: DemoReceiptLine[];
  subtotalPiastres: number;
}

interface DemoOrderState {
  lastOrder: DemoReceipt | null;
  setLastOrder: (order: DemoReceipt) => void;
  clearLastOrder: () => void;
}

// Intentionally IN-MEMORY only — NO persist middleware.
// Fictitious checkout inputs and receipts are never written to localStorage or sessionStorage.
export const useDemoOrder = create<DemoOrderState>((set) => ({
  lastOrder: null,
  setLastOrder: (order) => set({ lastOrder: order }),
  clearLastOrder: () => set({ lastOrder: null }),
}));

export function generateDemoReference(): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `DEMO-AIWA-${digits}`;
}
