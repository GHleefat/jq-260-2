export interface Topping {
  id: string;
  name: string;
  emoji: string;
  extraTime: number;
}

export interface InventoryItem {
  toppingId: string;
  name: string;
  emoji: string;
  stock: number;
  maxStock: number;
  restockTime: number;
}

export interface RestockEvent {
  toppingId: string;
  name: string;
  emoji: string;
  startTime: number;
  endTime: number;
}

export type ScheduleTaskKind = "order" | "restock";

export interface RestockTask {
  id: string;
  kind: "restock";
  toppingId: string;
  name: string;
  emoji: string;
  restockTime: number;
  totalTime: number;
}

export type ScheduleTask = Order | RestockTask;

export interface Order {
  id: string;
  kind?: "order";
  customerName: string;
  customerEmoji: string;
  toppings: Topping[];
  baseTime: number;
  totalTime: number;
  patience: number;
}

export interface ScheduleResult {
  orderId: string;
  order: Order;
  startTime: number;
  endTime: number;
  waitTime: number;
  isFailed: boolean;
  failReason?: "patience" | "out_of_stock";
  consumedStock: Record<string, number>;
}

export interface FullScheduleResult {
  results: ScheduleResult[];
  restockEvents: RestockEvent[];
  totalTime: number;
  failedOrders: number;
  totalPenalty: number;
}

export interface Rating {
  grade: "A" | "B" | "C" | "D" | "E";
  averageWaitTime: number;
  optimalAverageWaitTime: number;
  difference: number;
  message: string;
  failedOrders: number;
  totalPenalty: number;
  finalScore: number;
}
