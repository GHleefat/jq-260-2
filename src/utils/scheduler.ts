import type {
  FullScheduleResult,
  InventoryItem,
  Order,
  RestockEvent,
  RestockTask,
  ScheduleResult,
  ScheduleTask,
} from "../types";

export const PATIENCE_PENALTY = 50;
export const OUT_OF_STOCK_PENALTY = 40;

export function isOrder(task: ScheduleTask): task is Order {
  return (task as RestockTask).kind !== "restock";
}

export function isRestockTask(task: ScheduleTask): task is RestockTask {
  return (task as RestockTask).kind === "restock";
}

export function calculateFullSchedule(
  tasks: ScheduleTask[],
  initialInventory: InventoryItem[],
): FullScheduleResult {
  let currentTime = 0;
  const inventory: Record<string, number> = {};
  const inventoryMeta: Record<string, InventoryItem> = {};

  for (const item of initialInventory) {
    inventory[item.name] = item.stock;
    inventoryMeta[item.name] = item;
  }

  const results: ScheduleResult[] = [];
  const restockEvents: RestockEvent[] = [];
  let failedOrders = 0;
  let totalPenalty = 0;

  for (const task of tasks) {
    if (isRestockTask(task)) {
      const startTime = currentTime;
      const endTime = startTime + task.restockTime;
      restockEvents.push({
        toppingId: task.toppingId,
        name: task.name,
        emoji: task.emoji,
        startTime,
        endTime,
      });
      inventory[task.name] = inventoryMeta[task.name]?.maxStock ?? 3;
      currentTime = endTime;
      continue;
    }

    const order = task;
    const startTime = currentTime;
    const endTime = startTime + order.totalTime;
    const waitTime = endTime;

    let isFailed = false;
    let failReason: ScheduleResult["failReason"];
    const consumedStock: Record<string, number> = {};

    const toppingNames = order.toppings.map((t) => t.name);
    const uniqueToppingCounts: Record<string, number> = {};
    for (const name of toppingNames) {
      uniqueToppingCounts[name] = (uniqueToppingCounts[name] ?? 0) + 1;
    }

    let hasStock = true;
    for (const [name, count] of Object.entries(uniqueToppingCounts)) {
      if ((inventory[name] ?? 0) < count) {
        hasStock = false;
        break;
      }
    }

    if (!hasStock) {
      isFailed = true;
      failReason = "out_of_stock";
      failedOrders++;
      totalPenalty += OUT_OF_STOCK_PENALTY;
    } else if (waitTime > order.patience) {
      isFailed = true;
      failReason = "patience";
      failedOrders++;
      totalPenalty += PATIENCE_PENALTY;
    } else {
      for (const [name, count] of Object.entries(uniqueToppingCounts)) {
        inventory[name] -= count;
        consumedStock[name] = count;
      }
    }

    results.push({
      orderId: order.id,
      order,
      startTime,
      endTime,
      waitTime,
      isFailed,
      failReason,
      consumedStock,
    });

    currentTime = endTime;
  }

  return {
    results,
    restockEvents,
    totalTime: currentTime,
    failedOrders,
    totalPenalty,
  };
}

export function calculateSchedule(tasks: ScheduleTask[]): ScheduleResult[] {
  const initialInventory: InventoryItem[] = [];
  for (const task of tasks) {
    if (isOrder(task)) {
      for (const t of task.toppings) {
        if (!initialInventory.find((i) => i.name === t.name)) {
          initialInventory.push({
            toppingId: t.id,
            name: t.name,
            emoji: t.emoji,
            stock: 99,
            maxStock: 99,
            restockTime: 0,
          });
        }
      }
    }
  }
  return calculateFullSchedule(tasks, initialInventory).results;
}

export function calculateAverageWaitTime(tasks: ScheduleTask[]): number {
  const results = calculateSchedule(tasks);
  if (results.length === 0) return 0;
  const totalWaitTime = results.reduce((sum, r) => sum + r.waitTime, 0);
  return totalWaitTime / results.length;
}

export function getOptimalOrder(orders: Order[]): Order[] {
  return [...orders].sort((a, b) => {
    if (a.totalTime !== b.totalTime) {
      return a.totalTime - b.totalTime;
    }
    return a.patience - b.patience;
  });
}

export function getTotalTime(tasks: ScheduleTask[]): number {
  return tasks.reduce((sum, t) => sum + t.totalTime, 0);
}
