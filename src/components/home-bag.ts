import { create } from "zustand";
import { persist } from "zustand/middleware";
import { products } from "@/data/catalog";
type Line = { id: string; option: string; qty: number };
type Bag = { lines: Line[]; set: (line: Line) => void };
export function lookup({ id, option }: Line) {
  const item = products.find((p) => p.id === id);
  const variant = item?.variants.find((v) => v.id === option);
  if (!item || (item.variants.length ? !variant : option !== "")) return;
  return { item, variant, price: variant?.price ?? item.price };
}
function valid(l: Line) {
  return l && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= 99 && lookup(l);
}
export const useBag = create<Bag>()(
  persist(
    (set) => ({
      lines: [],
      set: (line) =>
        set((state) => {
          const lines = state.lines.filter(
            (l) => l.id !== line.id || l.option !== line.option,
          );
          if (valid(line)) lines.push(line);
          return { lines };
        }),
    }),
    {
      name: "aiwa-bag",
      version: 1,
      skipHydration: true,
      partialize: (state) => ({ lines: state.lines }),
      merge: (saved, current) => {
        const lines = (saved as Partial<Bag> | null)?.lines;
        return {
          ...current,
          lines: Array.isArray(lines)
            ? lines
                .filter(valid)
                .map(({ id, option, qty }) => ({ id, option, qty }))
            : [],
        };
      },
    },
  ),
);
