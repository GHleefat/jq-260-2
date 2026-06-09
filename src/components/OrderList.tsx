import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Order, ScheduleTask } from "../types";
import { OrderCard } from "./OrderCard";
import { useGameStore } from "../hooks/useGameStore";
import { calculateFullSchedule, isOrder } from "../utils/scheduler";

interface OrderListProps {
  disabled?: boolean;
  highlightOptimal?: boolean;
}

export function OrderList({
  disabled = false,
  highlightOptimal = false,
}: OrderListProps) {
  const { currentTasks, optimalOrder, inventory, actions } = useGameStore();
  const displayTasks: ScheduleTask[] = highlightOptimal
    ? optimalOrder
    : currentTasks;

  const schedule = calculateFullSchedule(displayTasks, inventory);
  const waitTimeMap: Record<string, number> = {};
  for (const r of schedule.results) {
    waitTimeMap[r.orderId] = r.waitTime;
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = displayTasks.findIndex((o) => o.id === active.id);
      const newIndex = displayTasks.findIndex((o) => o.id === over.id);
      const newTasks = arrayMove(displayTasks, oldIndex, newIndex);
      actions.reorderTasks(newTasks);
    }
  };

  const optimalIds = optimalOrder.map((o: Order) => o.id);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={displayTasks.map((o) => o.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-3">
          {displayTasks.map((task, index) => (
            <div
              key={task.id}
              style={{ animationDelay: `${index * 80}ms` }}
              className="animate-float-up"
            >
              <OrderCard
                task={task}
                index={index}
                disabled={disabled || highlightOptimal}
                isOptimal={
                  highlightOptimal ||
                  (isOrder(task) && optimalIds[index] === task.id)
                }
                onRemoveRestock={actions.removeRestockTask}
                waitTime={isOrder(task) ? waitTimeMap[task.id] : undefined}
              />
            </div>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
