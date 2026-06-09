import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, X } from "lucide-react";
import type { Order, RestockTask, ScheduleTask } from "../types";
import { cn } from "../lib/utils";
import { isOrder } from "../utils/scheduler";

interface OrderCardProps {
  task: ScheduleTask;
  index: number;
  disabled?: boolean;
  isOptimal?: boolean;
  onRemoveRestock?: (taskId: string) => void;
  waitTime?: number;
}

const orderColors = [
  "from-pancake-100 to-pancake-200 border-pancake-300",
  "from-orange-100 to-orange-200 border-orange-300",
  "from-amber-100 to-amber-200 border-amber-300",
  "from-yellow-100 to-yellow-200 border-yellow-300",
  "from-lime-100 to-lime-200 border-lime-300",
];

function getPatienceColor(patience: number, waitTime: number): string {
  if (waitTime > patience) return "bg-red-600";
  const buffer = patience - waitTime;
  if (buffer <= 30) return "bg-red-500";
  if (buffer <= 60) return "bg-orange-500";
  if (buffer <= 90) return "bg-pancake-500";
  return "bg-fresh-500";
}

function getPatienceEmoji(patience: number, waitTime: number): string {
  if (waitTime > patience) return "😡💢";
  const buffer = patience - waitTime;
  if (buffer <= 30) return "😡";
  if (buffer <= 60) return "😠";
  if (buffer <= 90) return "😐";
  return "😊";
}

function getPatienceTitle(patience: number, waitTime: number): string {
  if (waitTime > patience)
    return `预计等待 ${waitTime}秒 > 耐心 ${patience}秒，会生气离开！`;
  return `实际等待 ${waitTime}秒 / 最多愿意等 ${patience}秒`;
}

export function OrderCard({
  task,
  index,
  disabled = false,
  isOptimal = false,
  onRemoveRestock,
  waitTime,
}: OrderCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  if (!isOrder(task)) {
    const restockTask = task as RestockTask;
    return (
      <div
        ref={setNodeRef}
        style={style}
        className={cn(
          "relative bg-gradient-to-br from-blue-100 to-blue-200 border-blue-300 rounded-2xl p-4 border-2 shadow-md",
          "transition-all duration-200",
          isDragging && "shadow-2xl scale-105 rotate-2",
          !disabled &&
            "hover:shadow-lg hover:-translate-y-1 cursor-grab active:cursor-grabbing",
          disabled && "opacity-90",
        )}
      >
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex items-center justify-center w-10 h-10 rounded-full text-2xl shrink-0",
              disabled ? "bg-white/50" : "bg-white shadow-inner",
            )}
          >
            📦
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-display text-lg text-blue-600">
                补货：{restockTask.emoji} {restockTask.name}
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-500 text-white">
                ⏱️ {restockTask.restockTime}秒
              </span>
            </div>
            <div className="text-sm text-blue-500/80">
              补货期间不能制作煎饼，库存将恢复到最大数量
            </div>
          </div>

          {!disabled ? (
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveRestock?.(restockTask.id);
                }}
                className="p-2 rounded-lg hover:bg-red-100 transition-colors text-red-500 hover:text-red-600"
                title="取消补货"
              >
                <X size={20} />
              </button>
              <button
                {...attributes}
                {...listeners}
                className="p-2 rounded-lg hover:bg-white/50 transition-colors text-blue-500/50 hover:text-blue-500"
                title="拖拽排序"
              >
                <GripVertical size={20} />
              </button>
            </div>
          ) : null}
        </div>

        <div className="absolute -left-2 -top-2 w-8 h-8 rounded-full bg-blue-500 text-white font-display text-sm flex items-center justify-center shadow-md">
          {index + 1}
        </div>
      </div>
    );
  }

  const order = task as Order;
  const colorClass = orderColors[index % orderColors.length];
  const effectiveWaitTime = waitTime ?? order.totalTime;
  const patienceColor = getPatienceColor(order.patience, effectiveWaitTime);
  const patienceEmoji = getPatienceEmoji(order.patience, effectiveWaitTime);
  const patienceTitle =
    waitTime !== undefined
      ? getPatienceTitle(order.patience, effectiveWaitTime)
      : `最多愿意等 ${order.patience} 秒，超出会生气离开`;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative bg-gradient-to-br rounded-2xl p-4 border-2 shadow-md",
        "transition-all duration-200",
        colorClass,
        isDragging && "shadow-2xl scale-105 rotate-2",
        !disabled &&
          "hover:shadow-lg hover:-translate-y-1 cursor-grab active:cursor-grabbing",
        disabled && "opacity-90",
        isOptimal && "ring-2 ring-fresh-400 ring-offset-2",
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex items-center justify-center w-10 h-10 rounded-full text-2xl shrink-0",
            disabled ? "bg-white/50" : "bg-white shadow-inner",
          )}
        >
          {order.customerEmoji}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="font-display text-lg text-sauce-500">
              {order.customerName}
            </span>
            <span
              className={cn(
                "px-2 py-0.5 rounded-full text-xs font-bold text-white",
                order.totalTime <= 40
                  ? "bg-fresh-500"
                  : order.totalTime <= 50
                    ? "bg-pancake-500"
                    : "bg-orange-500",
              )}
            >
              ⏱️ {order.totalTime}秒
            </span>
            <span
              className={cn(
                "px-2 py-0.5 rounded-full text-xs font-bold text-white",
                patienceColor,
              )}
              title={patienceTitle}
            >
              {patienceEmoji}{" "}
              {waitTime !== undefined
                ? `${effectiveWaitTime}/${order.patience}秒`
                : `耐心 ${order.patience}秒`}
            </span>
            {isOptimal && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-fresh-500 text-white animate-pulse">
                ⭐ 最优
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-1 mb-2">
            <span className="text-sm text-sauce-500/80">🥞 基础煎饼</span>
            {order.toppings.map((t) => (
              <span
                key={t.id}
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-white/70 rounded-md text-sm"
                title={`${t.name} +${t.extraTime}秒`}
              >
                {t.emoji} {t.name}
              </span>
            ))}
          </div>

          {order.toppings.length > 0 && (
            <div className="text-xs text-sauce-500/60">
              基础 {order.baseTime}秒 + 配料 {order.toppings.length * 10}秒 ={" "}
              {order.totalTime}秒
            </div>
          )}
        </div>

        {!disabled && (
          <button
            {...attributes}
            {...listeners}
            className="p-2 rounded-lg hover:bg-white/50 transition-colors text-sauce-500/50 hover:text-sauce-500"
            title="拖拽排序"
          >
            <GripVertical size={20} />
          </button>
        )}
      </div>

      <div className="absolute -left-2 -top-2 w-8 h-8 rounded-full bg-sauce-500 text-white font-display text-sm flex items-center justify-center shadow-md">
        {index + 1}
      </div>
    </div>
  );
}
