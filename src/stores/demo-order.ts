import { create } from "zustand";
import type { CartLine } from "@/components/home-bag";

export type BranchId = "stanley" | "sidi-gaber";
export type PickupSlot = "asap" | "30min" | "60min";
export type PaymentMethod = "counter" | "card-on-pickup";

export interface DemoReceiptLine extends CartLine {
  unitPrice: number;
  lineTotal: number;
}

export interface DemoReceipt {
  reference: string;
  createdAt: string;
  branchId: BranchId;
  pickupSlot: PickupSlot;
  paymentMethod: PaymentMethod;
  customerName: string;
  customerPhone: string;
  notes: string;
  lines: DemoReceiptLine[];
  subtotalPiastres: number;
}

interface DemoOrderState {
  preferredBranch: BranchId;
  setPreferredBranch: (branchId: BranchId) => void;
  lastOrder: DemoReceipt | null;
  clearedRef: string | null;
  setLastOrder: (order: DemoReceipt) => void;
  markBagCleared: (reference: string) => void;
  clearLastOrder: () => void;
}

// Intentionally IN-MEMORY only — NO persist middleware.
// Fictitious checkout inputs, receipts, and session branch selection are never written to localStorage or sessionStorage.
export const useDemoOrder = create<DemoOrderState>((set) => ({
  preferredBranch: "stanley",
  setPreferredBranch: (preferredBranch) => set({ preferredBranch }),
  lastOrder: null,
  clearedRef: null,
  setLastOrder: (order) => set({ lastOrder: order, clearedRef: null }),
  markBagCleared: (reference) => set({ clearedRef: reference }),
  clearLastOrder: () => set({ lastOrder: null, clearedRef: null }),
}));

export function generateDemoReference(prefix = "DEMO-AIWA"): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${digits}`;
}
