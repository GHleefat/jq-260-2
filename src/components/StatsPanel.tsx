import { useGameStore } from "../hooks/useGameStore";
import {
  calculateAverageWaitTime,
  calculateFullSchedule,
  OUT_OF_STOCK_PENALTY,
  PATIENCE_PENALTY,
} from "../utils/scheduler";
import { Plus } from "lucide-react";
import { cn } from "../lib/utils";

export function StatsPanel() {
  const { currentTasks, optimalOrder, inventory, actions, isSubmitted } =
    useGameStore();
  const currentAvg = calculateAverageWaitTime(currentTasks);
  const optimalAvg = calculateAverageWaitTime(optimalOrder);
  const difference =
    optimalAvg === 0 ? 0 : ((currentAvg - optimalAvg) / optimalAvg) * 100;

  const schedule = calculateFullSchedule(currentTasks, inventory);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="bg-white/80 backdrop-blur rounded-2xl p-4 border border-pancake-200 shadow-md">
          <div className="text-xs text-sauce-500/60 mb-1">当前平均等待时间</div>
          <div className="text-3xl font-display text-pancake-600">
            {currentAvg.toFixed(1)}
            <span className="text-lg ml-1">秒</span>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur rounded-2xl p-4 border border-fresh-400/30 shadow-md">
          <div className="text-xs text-sauce-500/60 mb-1">最优平均等待时间</div>
          <div className="text-3xl font-display text-fresh-500">
            {optimalAvg.toFixed(1)}
            <span className="text-lg ml-1">秒</span>
          </div>
        </div>

        <div className="col-span-2 md:col-span-1 bg-white/80 backdrop-blur rounded-2xl p-4 border border-sauce-500/20 shadow-md">
          <div className="text-xs text-sauce-500/60 mb-1">与最优解差距</div>
          <div
            className={`text-3xl font-display ${
              difference <= 0.01
                ? "text-fresh-500"
                : difference < 25
                  ? "text-pancake-600"
                  : "text-orange-500"
            }`}
          >
            {difference <= 0.01 ? "完美！" : `+${difference.toFixed(1)}%`}
          </div>
        </div>
      </div>

      {schedule.failedOrders > 0 && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 shadow-md">
          <div className="font-display text-lg text-red-600 mb-2">
            ⚠️ 预计失败订单
          </div>
          <div className="space-y-1 text-sm">
            {schedule.results
              .filter((r) => r.isFailed)
              .map((r) => (
                <div
                  key={r.orderId}
                  className="flex items-center gap-2 text-red-500"
                >
                  <span>
                    {r.order.customerEmoji} {r.order.customerName}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-red-500 text-white">
                    {r.failReason === "patience"
                      ? `😡 超时 -${PATIENCE_PENALTY}分`
                      : `📦 缺货 -${OUT_OF_STOCK_PENALTY}分`}
                  </span>
                </div>
              ))}
            <div className="pt-2 mt-2 border-t border-red-200 font-bold text-red-600">
              合计扣分：-{schedule.totalPenalty} 分
            </div>
          </div>
        </div>
      )}

      <div className="bg-white/80 backdrop-blur rounded-2xl p-4 border border-pancake-200 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <div className="font-display text-lg text-sauce-500">📦 食材库存</div>
          <div className="text-xs text-sauce-500/60">
            点击 + 补货（补货需15秒）
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {inventory.map((item) => (
            <div
              key={item.toppingId}
              className={cn(
                "flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-all",
                item.stock === 0
                  ? "bg-red-50 border-red-300"
                  : item.stock <= 1
                    ? "bg-orange-50 border-orange-300"
                    : "bg-pancake-50 border-pancake-200",
              )}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-lg shrink-0">{item.emoji}</span>
                <span className="text-sm text-sauce-500 truncate">
                  {item.name}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className={cn(
                    "font-bold text-sm",
                    item.stock === 0
                      ? "text-red-600"
                      : item.stock <= 1
                        ? "text-orange-600"
                        : "text-fresh-600",
                  )}
                >
                  {item.stock}/{item.maxStock}
                </span>
                {!isSubmitted && (
                  <button
                    onClick={() => actions.addRestockTask(item)}
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center transition-all",
                      "bg-blue-500 text-white hover:bg-blue-600 active:scale-95",
                      "shadow-sm",
                    )}
                    title={`补货 ${item.name}（${item.restockTime}秒）`}
                  >
                    <Plus size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
