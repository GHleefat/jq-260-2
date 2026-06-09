import { create } from 'zustand';
import type { InventoryItem, Order, Rating, RestockTask, ScheduleTask } from '../types';
import { generateInitialInventory, generateOrders } from '../utils/orderGenerator';
import {
  calculateAverageWaitTime,
  calculateFullSchedule,
  getOptimalOrder,
  isOrder,
} from '../utils/scheduler';
import { calculateRating } from '../utils/rating';

interface GameState {
  orders: Order[];
  inventory: InventoryItem[];
  currentTasks: ScheduleTask[];
  isSubmitted: boolean;
  rating: Rating | null;
  optimalOrder: Order[];
  showOptimalHint: boolean;
  actions: {
    generateOrders: () => void;
    reorderTasks: (newTasks: ScheduleTask[]) => void;
    addRestockTask: (item: InventoryItem) => void;
    removeRestockTask: (taskId: string) => void;
    submitSchedule: () => void;
    toggleOptimalHint: () => void;
    resetGame: () => void;
  };
}

function buildRestockTask(item: InventoryItem): RestockTask {
  return {
    id: `restock-${item.toppingId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'restock',
    toppingId: item.toppingId,
    name: item.name,
    emoji: item.emoji,
    restockTime: item.restockTime,
    totalTime: item.restockTime,
  };
}

function countOrders(tasks: ScheduleTask[]): number {
  return tasks.filter(isOrder).length;
}

export const useGameStore = create<GameState>((set, get) => {
  const initialOrders = generateOrders(5);
  const initialInventory = generateInitialInventory();
  return {
    orders: initialOrders,
    inventory: initialInventory,
    currentTasks: initialOrders,
    isSubmitted: false,
    rating: null,
    optimalOrder: getOptimalOrder(initialOrders),
    showOptimalHint: false,
    actions: {
      generateOrders: () => {
        const newOrders = generateOrders(5);
        const newInventory = generateInitialInventory();
        set({
          orders: newOrders,
          inventory: newInventory,
          currentTasks: newOrders,
          isSubmitted: false,
          rating: null,
          optimalOrder: getOptimalOrder(newOrders),
          showOptimalHint: false,
        });
      },
      reorderTasks: (newTasks: ScheduleTask[]) => {
        set({ currentTasks: newTasks });
      },
      addRestockTask: (item: InventoryItem) => {
        const task = buildRestockTask(item);
        set((state) => ({ currentTasks: [...state.currentTasks, task] }));
      },
      removeRestockTask: (taskId: string) => {
        set((state) => ({
          currentTasks: state.currentTasks.filter((t) => t.id !== taskId),
        }));
      },
      submitSchedule: () => {
        const { currentTasks, optimalOrder, inventory, orders } = get();
        const schedule = calculateFullSchedule(currentTasks, inventory);
        const successfulWaits = schedule.results
          .filter((r) => !r.isFailed)
          .map((r) => r.waitTime);
        const currentAvg =
          successfulWaits.length > 0
            ? successfulWaits.reduce((a, b) => a + b, 0) / successfulWaits.length
            : calculateAverageWaitTime(orders);

        const optimalSchedule = calculateFullSchedule(optimalOrder, inventory);
        const optimalSuccessfulWaits = optimalSchedule.results
          .filter((r) => !r.isFailed)
          .map((r) => r.waitTime);
        const optimalAvg =
          optimalSuccessfulWaits.length > 0
            ? optimalSuccessfulWaits.reduce((a, b) => a + b, 0) /
              optimalSuccessfulWaits.length
            : calculateAverageWaitTime(optimalOrder);

        const rating = calculateRating(currentAvg, optimalAvg, {
          failedOrders: schedule.failedOrders,
          totalOrders: countOrders(currentTasks),
          totalPenalty: schedule.totalPenalty,
        });
        set({ isSubmitted: true, rating });
      },
      toggleOptimalHint: () => {
        set((state) => ({ showOptimalHint: !state.showOptimalHint }));
      },
      resetGame: () => {
        const { orders } = get();
        set({
          currentTasks: orders,
          isSubmitted: false,
          rating: null,
          showOptimalHint: false,
        });
      },
    },
  };
});
