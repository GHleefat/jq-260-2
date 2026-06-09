import type { InventoryItem, Order, Topping } from "../types";

export const AVAILABLE_TOPPINGS: Omit<Topping, "id">[] = [
  { name: "鸡蛋", emoji: "🍳", extraTime: 10 },
  { name: "火腿肠", emoji: "🌭", extraTime: 10 },
  { name: "辣条", emoji: "🌶️", extraTime: 10 },
  { name: "生菜", emoji: "🥬", extraTime: 10 },
  { name: "薄脆", emoji: "🥖", extraTime: 10 },
  { name: "肉松", emoji: "🥩", extraTime: 10 },
];

export const DEFAULT_MAX_STOCK = 3;
export const DEFAULT_RESTOCK_TIME = 15;

const CUSTOMERS = [
  { name: "王大爷", emoji: "👴" },
  { name: "李阿姨", emoji: "👵" },
  { name: "上班族", emoji: "👨‍💼" },
  { name: "学生妹", emoji: "👧" },
  { name: "程序员", emoji: "👨‍💻" },
  { name: "阿姨", emoji: "🧑‍🍳" },
  { name: "大叔", emoji: "🧔" },
  { name: "小朋友", emoji: "👦" },
  { name: "小姐姐", emoji: "👩" },
  { name: "外卖员", emoji: "🛵" },
];

const BASE_TIME = 30;

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function pickRandom<T>(arr: T[], min: number, max: number): T[] {
  const count = Math.floor(Math.random() * (max - min + 1)) + min;
  return shuffle(arr).slice(0, count);
}

export function generateOrders(count: number = 5): Order[] {
  const selectedCustomers = shuffle(CUSTOMERS).slice(0, count);

  return selectedCustomers.map((customer, index) => {
    const numToppings = Math.floor(Math.random() * 4);
    const selectedToppings = pickRandom(
      AVAILABLE_TOPPINGS,
      Math.max(0, numToppings - 1),
      numToppings,
    );
    const toppingsWithId: Topping[] = selectedToppings.map((t, i) => ({
      ...t,
      id: `topping-${index}-${i}-${Date.now()}`,
    }));
    const totalExtra = toppingsWithId.reduce((sum, t) => sum + t.extraTime, 0);
    const totalTime = BASE_TIME + totalExtra;

    const minPatience = totalTime + 30;
    const maxPatience = totalTime + 120;
    const patience =
      Math.floor(Math.random() * (maxPatience - minPatience + 1)) + minPatience;

    return {
      id: `order-${index}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      customerName: customer.name,
      customerEmoji: customer.emoji,
      toppings: toppingsWithId,
      baseTime: BASE_TIME,
      totalTime,
      patience,
    };
  });
}

export function generateInitialInventory(): InventoryItem[] {
  return AVAILABLE_TOPPINGS.map((t, index) => ({
    toppingId: `inv-${index}-${t.name}`,
    name: t.name,
    emoji: t.emoji,
    stock: DEFAULT_MAX_STOCK,
    maxStock: DEFAULT_MAX_STOCK,
    restockTime: DEFAULT_RESTOCK_TIME,
  }));
}
